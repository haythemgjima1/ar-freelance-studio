import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { MessageCircle, Send, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import ChatMessage, { Message } from "./ChatMessage";
import { v4 as uuidv4 } from "@/lib/uuid";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const ChatBot: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Scroll to bottom when messages change
    if (endOfMessagesRef.current) {
      endOfMessagesRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Load messages from localStorage
  useEffect(() => {
    const savedMessages = localStorage.getItem("chatMessages");
    if (savedMessages) {
      try {
        const parsedMessages = JSON.parse(savedMessages);
        setMessages(parsedMessages);
      } catch (error) {
        console.error("Failed to parse saved messages:", error);
      }
    } else {
      // Add welcome message if no saved messages
      const welcomeMessage: Message = {
        id: uuidv4(),
        content: "Hi there! I'm your AI assistant. How can I help you with the AR Freelance Platform?",
        role: "assistant",
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, []);

  // Save messages to localStorage when they change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("chatMessages", JSON.stringify(messages));
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (input.trim() === "" || isLoading) return;

    const userMessage: Message = {
      id: uuidv4(),
      content: input.trim(),
      role: "user",
      timestamp: new Date(),
    };

    setIsError(false);
    setConnectionError(null);
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Format messages for the API
      const apiMessages = messages
        .concat(userMessage)
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map(({ content, role }) => ({ content, role }));

      // Limit to last 10 messages for context
      const limitedMessages = apiMessages.slice(-10);

      console.log("Sending messages to API:", limitedMessages);

      // Add timeout to prevent hanging requests
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Request timed out")), 15000);
      });

      const responsePromise = supabase.functions.invoke("chatbot", {
        body: { messages: limitedMessages },
      });

      // Race between response and timeout
      const response = await Promise.race([responsePromise, timeoutPromise]) as any;

      console.log("Response from API:", response);

      if (response.error) {
        console.error("Error from Supabase function:", response.error);
        throw new Error(response.error.message || "Failed to get response");
      }

      const data = response.data;

      if (!data || !data.message) {
        console.error("Invalid response format:", data);
        throw new Error("Received invalid response format");
      }

      const botMessage: Message = {
        id: uuidv4(),
        content: data.message,
        role: "assistant",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      setIsError(true);
      
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setConnectionError(errorMessage.includes("Failed to send a request") 
        ? "Unable to connect to the AI service. The edge function may not be deployed or accessible." 
        : "Failed to get a response from the AI service. Please try again later.");
      
      // Add error message to chat
      const errorChatMessage: Message = {
        id: uuidv4(),
        content: "Sorry, I'm having trouble connecting to the AI service. Please try again later.",
        role: "assistant",
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, errorChatMessage]);
      
      toast({
        title: "Error",
        description: error instanceof Error 
          ? `Failed to get a response: ${error.message}` 
          : "Failed to get a response. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (messages.length >= 2) {
      const lastUserMessage = [...messages].reverse().find(m => m.role === "user");
      if (lastUserMessage) {
        setInput(lastUserMessage.content);
      }
    }
  };

  const clearMessages = () => {
    // Keep only the welcome message
    const welcomeMessage: Message = {
      id: uuidv4(),
      content: "Hi there! I'm your AI assistant. How can I help you with the AR Freelance Platform?",
      role: "assistant",
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
    localStorage.setItem("chatMessages", JSON.stringify([welcomeMessage]));
    setConnectionError(null);
    setIsError(false);
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        size="icon"
        className="fixed bottom-4 right-4 h-12 w-12 rounded-full shadow-lg z-50"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="sm:max-w-md p-0 flex flex-col h-full">
          <SheetHeader className="px-4 py-3 border-b flex justify-between items-center">
            <SheetTitle>AR Freelance Assistant</SheetTitle>
            <Button variant="ghost" size="sm" onClick={clearMessages}>
              Clear Chat
            </Button>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-4 py-2">
            {connectionError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Connection Error</AlertTitle>
                <AlertDescription>
                  {connectionError}
                </AlertDescription>
              </Alert>
            )}
            
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex justify-start mb-4 gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground">AI</AvatarFallback>
                </Avatar>
                <div className="px-4 py-3 rounded-lg bg-muted text-foreground rounded-tl-none max-w-[80%]">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 rounded-full bg-current animate-bounce" />
                    <div className="w-2 h-2 rounded-full bg-current animate-bounce [animation-delay:0.2s]" />
                    <div className="w-2 h-2 rounded-full bg-current animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
            {isError && (
              <div className="flex justify-center my-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleRetry} 
                  className="text-xs"
                >
                  Retry last message
                </Button>
              </div>
            )}
            <div ref={endOfMessagesRef} />
          </div>

          <form
            onSubmit={handleSendMessage}
            className="border-t p-4 flex items-center gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={isLoading || input.trim() === ""}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default ChatBot;
