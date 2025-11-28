
import React, { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatRelative } from "date-fns";
import { Send, User } from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Updated interface to match the actual database schema
interface Message {
  id: string;
  content: string;
  created_at: string;
  sender_id: string;
  receiver_id: string;
  is_read: boolean;
  project_id: string | null;
  profiles?: {
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  };
}

export const Chat: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch initial messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const { data, error } = await supabase
          .from("messages")
          .select(`
            *,
            profiles:sender_id(first_name, last_name, avatar_url)
          `)
          .order("created_at", { ascending: true })
          .limit(100);

        if (error) {
          console.error("Error fetching messages:", error);
          return;
        }

        if (data) {
          // Apply a type cast with validation
          const typedMessages = data.map(msg => {
            // Ensure profiles exists and has expected structure
            const validatedMsg = {
              ...msg,
              profiles: msg.profiles && typeof msg.profiles === 'object' ? {
                first_name: (msg.profiles as any).first_name || "Unknown",
                last_name: (msg.profiles as any).last_name || "User",
                avatar_url: (msg.profiles as any).avatar_url || null
              } : {
                first_name: "Unknown",
                last_name: "User",
                avatar_url: null
              }
            };
            return validatedMsg as Message;
          });
          
          setMessages(typedMessages);
        }
      } catch (error) {
        console.error("Error in fetchMessages:", error);
      }
    };

    fetchMessages();
  }, []);

  // Subscribe to new messages
  useEffect(() => {
    // Set up realtime subscription
    const channel = supabase
      .channel("public:messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        async (payload) => {
          console.log("New message received:", payload);
          // When a new message is inserted, we need to fetch the profile data
          const newMessage = payload.new as Message;
          
          // Fetch profile data for the new message
          const { data: profileData } = await supabase
            .from("profiles")
            .select("first_name, last_name, avatar_url")
            .eq("id", newMessage.sender_id)
            .single();
            
          // Add the profile data to the message
          const enrichedMessage = {
            ...newMessage,
            profiles: profileData || {
              first_name: "Unknown",
              last_name: "User",
              avatar_url: null,
            },
          };
          
          setMessages((prev) => [...prev, enrichedMessage as Message]);
          
          // Update read status if the message is for this user
          if (user && newMessage.receiver_id === user.id) {
            await supabase
              .from("messages")
              .update({ is_read: true })
              .eq("id", newMessage.id);
              
            // Show a notification
            toast({
              title: "New message",
              description: `From ${profileData?.first_name || 'Unknown'}: ${newMessage.content.substring(0, 30)}${newMessage.content.length > 30 ? '...' : ''}`,
            });
          }
        }
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !newMessage.trim() || isLoading) return;
    
    setIsLoading(true);
    
    try {
      // Using a broadcast message approach where receiver_id is the same as sender_id
      // This makes it a public chat room where everyone can see the messages
      const { error } = await supabase.from("messages").insert({
        content: newMessage.trim(),
        sender_id: user.id,
        receiver_id: user.id, // Using same ID for public chat room
        is_read: true,
        project_id: null
      });

      if (error) {
        console.error("Error sending message:", error);
        return;
      }

      setNewMessage("");
    } catch (error) {
      console.error("Error in handleSendMessage:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return formatRelative(new Date(dateString), new Date());
    } catch (error) {
      return "Unknown time";
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  return (
    <Card className="w-full max-w-3xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-center">Chat Room</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Messages Area */}
        <ScrollArea className="h-[400px] p-4 border rounded-md bg-muted/20">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No messages yet. Be the first to say hello!
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => {
                const isCurrentUser = user?.id === message.sender_id;
                return (
                  <div
                    key={message.id}
                    className={`flex gap-2 ${
                      isCurrentUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isCurrentUser && (
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={message.profiles?.avatar_url || ''} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          {message.profiles ? 
                            getInitials(message.profiles.first_name, message.profiles.last_name) : 
                            "??"
                          }
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`px-4 py-2 rounded-lg max-w-[80%] ${
                        isCurrentUser
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary"
                      }`}
                    >
                      <div className="text-xs font-medium opacity-70 mb-1">
                        {message.profiles
                          ? `${message.profiles.first_name} ${message.profiles.last_name}`
                          : "Unknown User"}
                      </div>
                      <div className="break-words">{message.content}</div>
                      <div className="text-xs opacity-50 mt-1 text-right">
                        {formatDate(message.created_at)}
                      </div>
                    </div>
                    {isCurrentUser && (
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={message.profiles?.avatar_url || ''} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          {message.profiles ? 
                            getInitials(message.profiles.first_name, message.profiles.last_name) : 
                            "ME"
                          }
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        {/* Message Input */}
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            disabled={!user || isLoading}
            className="flex-1"
          />
          <Button type="submit" disabled={!user || isLoading || !newMessage.trim()}>
            <Send className="h-4 w-4 mr-2" />
            Send
          </Button>
        </form>

        {!user && (
          <div className="text-center text-sm text-muted-foreground">
            Please log in to join the chat.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Chat;
