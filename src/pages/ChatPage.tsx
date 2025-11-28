
import React from "react";
import { Helmet } from "react-helmet-async";
import Chat from "@/components/Chat";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const ChatPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Chat Room | AR Freelance Platform</title>
      </Helmet>
      <Navbar />
      <main className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-8 text-center">Chat Room</h1>
        <div className="mb-16">
          <Chat />
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ChatPage;
