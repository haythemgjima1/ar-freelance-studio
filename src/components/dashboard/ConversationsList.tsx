import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Send, 
  User, 
  MessageCircle, 
  Trash2, 
  MoreVertical,
  Paperclip,
  X,
  FileType,
  Download,
  Image as ImageIcon
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { GoBackButton } from './GoBackButton';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";

interface Message {
  id: string;
  content: string;
  created_at: string;
  sender_id: string;
  receiver_id: string;
  is_read: boolean;
  project_id: string | null;
  file_url: string | null;
  file_type: string | null;
  file_name: string | null;
}

interface Conversation {
  id: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  unread: number;
  last_message?: {
    content: string;
    created_at: string;
    file_url?: string | null;
  };
}

export const ConversationsList = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<string | null>(null);
  const [conversationToDelete, setConversationToDelete] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch conversations
  useEffect(() => {
    if (!user) return;
    
    const fetchConversations = async () => {
      try {
        // Get all messages where current user is sender or receiver
        const { data: messagesData, error } = await supabase
          .from('messages')
          .select(`
            id,
            content,
            sender_id,
            receiver_id,
            created_at,
            is_read,
            file_url,
            file_type,
            file_name,
            project_id
          `)
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order('created_at', { ascending: false });
          
        if (error) throw error;
        
        if (!messagesData) return;
        
        // Process messages to get unique conversations
        const conversationsMap = new Map<string, Conversation>();
        
        for (const message of messagesData) {
          // Explicitly type the message with the file attachment properties
          const typedMessage = message as Message;
          
          // Determine the other party in the conversation
          const otherPartyId = typedMessage.sender_id === user.id 
            ? typedMessage.receiver_id 
            : typedMessage.sender_id;
            
          // Skip if we've already processed this conversation
          if (conversationsMap.has(otherPartyId)) {
            // Just update the unread count if needed
            if (typedMessage.receiver_id === user.id && !typedMessage.is_read) {
              const conversation = conversationsMap.get(otherPartyId)!;
              conversation.unread += 1;
              conversationsMap.set(otherPartyId, conversation);
            }
            continue;
          }
          
          // Get the other party's profile data
          const { data: profileData } = await supabase
            .from('profiles')
            .select('first_name, last_name, avatar_url')
            .eq('id', otherPartyId)
            .single();
            
          if (!profileData) continue;
          
          // Count unread messages
          const unreadCount = typedMessage.receiver_id === user.id && !typedMessage.is_read ? 1 : 0;
          
          // Add to conversations map
          conversationsMap.set(otherPartyId, {
            id: otherPartyId,
            first_name: profileData.first_name,
            last_name: profileData.last_name,
            avatar_url: profileData.avatar_url,
            unread: unreadCount,
            last_message: {
              content: typedMessage.content,
              created_at: typedMessage.created_at,
              file_url: typedMessage.file_url
            }
          });
        }
        
        setConversations(Array.from(conversationsMap.values()));
      } catch (error) {
        console.error('Error fetching conversations:', error);
        toast.error('Failed to load conversations');
      }
    };
    
    fetchConversations();
    
    // Subscribe to new messages
    const channel = supabase
      .channel('messages_changes')
      .on('postgres_changes', 
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${user.id}`
        }, 
        (payload) => {
          const message = payload.new as Message;
          // Update conversations list
          fetchConversations();
          // Update current conversation if active
          if (selectedConversation?.id === message.sender_id) {
            setMessages(prev => [...prev, message]);
            // Mark as read
            supabase
              .from('messages')
              .update({ is_read: true })
              .eq('id', message.id);
          } else {
            // Notify user of new message
            toast.info('You received a new message');
          }
        })
      .on('postgres_changes',
        {
          event: 'DELETE', 
          schema: 'public',
          table: 'messages'
        },
        () => {
          // Refresh conversations and messages after deletion
          fetchConversations();
          if (selectedConversation) {
            fetchMessages(selectedConversation.id);
          }
        }
      )
      .subscribe();
      
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);
  
  // Fetch messages when a conversation is selected
  useEffect(() => {
    if (!user || !selectedConversation) return;
    fetchMessages(selectedConversation.id);
  }, [user, selectedConversation]);
  
  // Function to fetch messages for selected conversation
  const fetchMessages = async (conversationId: string) => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${conversationId}),and(sender_id.eq.${conversationId},receiver_id.eq.${user.id})`)
        .order('created_at');
        
      if (error) throw error;
      
      if (data) {
        // Cast data to Message[] to ensure TypeScript knows file_url, file_type, and file_name are present
        setMessages(data as Message[]);
        
        // Mark unread messages as read
        const unreadMessages = data.filter(m => 
          m.receiver_id === user.id && !m.is_read
        );
        
        if (unreadMessages.length > 0) {
          await Promise.all(unreadMessages.map(msg => 
            supabase
              .from('messages')
              .update({ is_read: true })
              .eq('id', msg.id)
          ));
          
          // Update conversation unread count
          setConversations(prev => 
            prev.map(conv => 
              conv.id === selectedConversation.id
                ? { ...conv, unread: 0 }
                : conv
            )
          );
        }
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };
  
  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !selectedConversation || (!newMessage.trim() && !fileInputRef.current?.files?.[0]) || loading) return;
    
    setLoading(true);
    try {
      // Handle file upload first if there's a file
      let fileUrl = null;
      let fileType = null;
      let fileName = null;
      
      const file = fileInputRef.current?.files?.[0];
      if (file) {
        setIsUploading(true);
        
        // Create a unique file path
        const fileExt = file.name.split('.').pop();
        const filePath = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        
        // Upload file to storage with progress tracking
        const { data, error } = await supabase
          .storage
          .from('message_attachments')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          });
          
        // Track progress separately if needed
        setUploadProgress(100); // Since we can't track progress directly, we set to complete
            
        if (error) throw error;
        
        // Get public URL
        const { data: { publicUrl } } = supabase
          .storage
          .from('message_attachments')
          .getPublicUrl(filePath);
          
        fileUrl = publicUrl;
        fileType = file.type;
        fileName = file.name;
        
        setIsUploading(false);
        setUploadProgress(0);
        
        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
      
      // Send message
      const messageContent = newMessage.trim() || (file ? `Sent a file: ${file.name}` : '');
      
      const { error } = await supabase
        .from('messages')
        .insert({
          content: messageContent,
          sender_id: user.id,
          receiver_id: selectedConversation.id,
          is_read: false,
          file_url: fileUrl,
          file_type: fileType,
          file_name: fileName
        });
        
      if (error) throw error;
      
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    } finally {
      setLoading(false);
      setIsUploading(false);
      setUploadProgress(0);
    }
  };
  
  const handleDeleteMessage = async (messageId: string) => {
    setMessageToDelete(messageId);
    setIsDeleteDialogOpen(true);
  };
  
  const handleDeleteConversation = (conversationId: string) => {
    setConversationToDelete(conversationId);
    setIsDeleteDialogOpen(true);
  };
  
  const confirmDeleteMessage = async () => {
    if (!messageToDelete) return;
    
    try {
      // Delete the message
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', messageToDelete);
        
      if (error) throw error;
      
      // Remove from local state
      setMessages(prev => prev.filter(m => m.id !== messageToDelete));
      toast.success('Message deleted');
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Failed to delete message');
    } finally {
      setIsDeleteDialogOpen(false);
      setMessageToDelete(null);
    }
  };
  
  const confirmDeleteConversation = async () => {
    if (!conversationToDelete || !user) return;
    
    try {
      // Delete all messages in conversation
      const { error } = await supabase
        .from('messages')
        .delete()
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${conversationToDelete}),and(sender_id.eq.${conversationToDelete},receiver_id.eq.${user.id})`);
        
      if (error) throw error;
      
      // Remove from local state
      setConversations(prev => prev.filter(c => c.id !== conversationToDelete));
      if (selectedConversation?.id === conversationToDelete) {
        setSelectedConversation(null);
        setMessages([]);
      }
      
      toast.success('Conversation deleted');
    } catch (error) {
      console.error('Error deleting conversation:', error);
      toast.error('Failed to delete conversation');
    } finally {
      setIsDeleteDialogOpen(false);
      setConversationToDelete(null);
    }
  };
  
  const handleFileChange = () => {
    // This is just to trigger the file input dialog
    fileInputRef.current?.click();
  };
  
  const removeSelectedFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return 'Unknown time';
    }
  };
  
  const getFileIcon = (fileType: string | undefined | null) => {
    if (!fileType) return <FileType className="h-4 w-4" />;
    
    if (fileType.startsWith('image/')) {
      return <ImageIcon className="h-4 w-4" />;
    }
    
    return <FileType className="h-4 w-4" />;
  };
  
  const renderFilePreview = (message: Message) => {
    if (!message.file_url) return null;
    
    if (message.file_type?.startsWith('image/')) {
      return (
        <div className="mt-2">
          <img 
            src={message.file_url} 
            alt="Attached image" 
            className="max-h-32 max-w-full rounded-md" 
          />
        </div>
      );
    }
    
    return (
      <div className="mt-2 flex items-center gap-2 p-2 bg-muted/30 rounded-md">
        {getFileIcon(message.file_type)}
        <span className="text-xs truncate flex-1">{message.file_name || "Attachment"}</span>
        <a 
          href={message.file_url} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="ml-2"
          download
        >
          <Download className="h-4 w-4" />
        </a>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <GoBackButton />
      
      <div className="flex h-[calc(100vh-200px)] gap-4">
        {/* Conversations List */}
        <Card className="w-80">
          <CardHeader>
            <CardTitle>Conversations</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[calc(100vh-300px)]">
              <div className="space-y-2">
                {conversations.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    No conversations yet
                  </div>
                ) : (
                  conversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className="relative flex items-center p-3 rounded-md cursor-pointer gap-3 group hover:bg-muted"
                    >
                      <div
                        onClick={() => setSelectedConversation(conversation)}
                        className={`flex items-center flex-1 gap-3 ${
                          selectedConversation?.id === conversation.id
                            ? 'bg-primary/10'
                            : ''
                        }`}
                      >
                        <Avatar>
                          <AvatarImage src={conversation.avatar_url || ''} />
                          <AvatarFallback className="bg-primary/10">
                            <User className="h-4 w-4 text-primary" />
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between">
                            <p className="font-medium truncate">
                              {conversation.first_name} {conversation.last_name}
                            </p>
                            <span className="text-xs text-muted-foreground">
                              {conversation.last_message && formatTime(conversation.last_message.created_at)}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {conversation.last_message?.file_url 
                              ? "Sent an attachment"
                              : conversation.last_message?.content}
                          </p>
                        </div>
                      </div>

                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem 
                              onClick={() => handleDeleteConversation(conversation.id)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete conversation
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      
                      {conversation.unread > 0 && (
                        <Badge className="absolute top-1 right-1">{conversation.unread}</Badge>
                      )}
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="flex-1 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {selectedConversation ? (
                <>
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={selectedConversation.avatar_url || ''} />
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  {selectedConversation.first_name} {selectedConversation.last_name}
                </>
              ) : (
                <>
                  <MessageCircle className="h-5 w-5" />
                  Select a conversation
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col overflow-hidden">
            {selectedConversation ? (
              <>
                <ScrollArea className="flex-1 px-4">
                  <div className="space-y-4 py-4">
                    {loading && messages.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        Loading messages...
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No messages yet. Send a message to start the conversation.
                      </div>
                    ) : (
                      messages.map((message) => {
                        const isCurrentUser = message.sender_id === user?.id;
                        return (
                          <div
                            key={message.id}
                            className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} group`}
                          >
                            <div
                              className={`rounded-lg px-4 py-2 max-w-[70%] relative ${
                                isCurrentUser
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted'
                              }`}
                            >
                              <div className="pr-6">{message.content}</div>
                              {renderFilePreview(message)}
                              <div className="text-xs opacity-70 mt-1 text-right">
                                {formatTime(message.created_at)}
                              </div>
                              
                              {isCurrentUser && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 absolute -right-2 -top-2 opacity-0 group-hover:opacity-100 transition-opacity bg-background text-foreground hover:bg-destructive hover:text-destructive-foreground rounded-full"
                                  onClick={() => handleDeleteMessage(message.id)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
                
                <form onSubmit={handleSendMessage} className="mt-4 flex flex-col gap-2">
                  {/* File upload progress */}
                  {isUploading && (
                    <div className="space-y-2 p-2 bg-muted rounded-md">
                      <div className="flex justify-between text-xs">
                        <span>Uploading file...</span>
                        <span>{Math.round(uploadProgress)}%</span>
                      </div>
                      <Progress value={uploadProgress} max={100} />
                    </div>
                  )}
                  
                  {/* File display when selected but not yet uploaded */}
                  {fileInputRef.current?.files?.[0] && !isUploading && (
                    <div className="flex items-center p-2 bg-muted rounded-md">
                      <FileType className="h-4 w-4 mr-2" />
                      <span className="text-sm truncate flex-1">
                        {fileInputRef.current.files[0].name}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={removeSelectedFile}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handleFileChange}
                      disabled={loading || isUploading || Boolean(fileInputRef.current?.files?.[0])}
                    >
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message..."
                      disabled={loading || isUploading}
                      className="flex-1"
                    />
                    <Button
                      type="submit"
                      disabled={
                        loading || 
                        isUploading || 
                        (!newMessage.trim() && !fileInputRef.current?.files?.[0])
                      }
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                    
                    {/* Hidden file input */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={() => setNewMessage('')}
                      accept="image/*, application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    />
                  </div>
                </form>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                Select a conversation to start messaging
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Delete confirmation dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              {messageToDelete
                ? "This message will be permanently deleted."
                : "This will delete the entire conversation and all its messages. This action cannot be undone."
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={messageToDelete ? confirmDeleteMessage : confirmDeleteConversation}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ConversationsList;
