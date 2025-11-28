
-- Add file columns to messages table
ALTER TABLE public.messages
ADD COLUMN IF NOT EXISTS file_url TEXT,
ADD COLUMN IF NOT EXISTS file_type TEXT,
ADD COLUMN IF NOT EXISTS file_name TEXT;

-- Enable row level security
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Create policy for users to select messages
CREATE POLICY IF NOT EXISTS "Users can view their own messages"
ON public.messages
FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Create policy for users to insert messages
CREATE POLICY IF NOT EXISTS "Users can insert messages"
ON public.messages
FOR INSERT
WITH CHECK (auth.uid() = sender_id);

-- Create policy for users to update their own messages
CREATE POLICY IF NOT EXISTS "Users can update their own messages"
ON public.messages
FOR UPDATE
USING (auth.uid() = sender_id);

-- Create policy for users to delete their own messages
CREATE POLICY IF NOT EXISTS "Users can delete their own messages"
ON public.messages
FOR DELETE
USING (auth.uid() = sender_id);

-- Create the message_attachments bucket if it doesn't exist
SELECT create_bucket_if_not_exists('message_attachments', true);

-- Enable realtime for messages table to get live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
