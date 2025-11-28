
-- Function to create bucket if it doesn't exist
CREATE OR REPLACE FUNCTION public.create_bucket_if_not_exists(
  bucket_name TEXT,
  is_public BOOLEAN DEFAULT FALSE
) RETURNS VOID AS $$
DECLARE
  bucket_exists BOOLEAN;
BEGIN
  -- Check if bucket exists
  SELECT EXISTS (
    SELECT 1 FROM storage.buckets WHERE name = bucket_name
  ) INTO bucket_exists;
  
  -- Create bucket if it doesn't exist
  IF NOT bucket_exists THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit)
    VALUES (bucket_name, bucket_name, is_public, 104857600); -- 100MB limit
    
    -- Create policy to allow authenticated users to select objects
    INSERT INTO storage.policies (name, object, definition, operation)
    VALUES (
      'Any authenticated user can select objects',
      'bucket_id = ''' || bucket_name || '''',
      '(auth.role() = ''authenticated'')',
      'SELECT'
    );
    
    -- Create policy to allow authenticated users to insert objects
    INSERT INTO storage.policies (name, object, definition, operation)
    VALUES (
      'Any authenticated user can insert objects into the bucket',
      'bucket_id = ''' || bucket_name || '''',
      '(auth.role() = ''authenticated'')',
      'INSERT'
    );
    
    -- Create policy to allow users to update their own objects
    INSERT INTO storage.policies (name, object, definition, operation)
    VALUES (
      'Users can update their own objects',
      'bucket_id = ''' || bucket_name || '''',
      '(auth.uid() = owner)',
      'UPDATE'
    );
    
    -- Create policy to allow users to delete their own objects
    INSERT INTO storage.policies (name, object, definition, operation)
    VALUES (
      'Users can delete their own objects',
      'bucket_id = ''' || bucket_name || '''',
      '(auth.uid() = owner)',
      'DELETE'
    );
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Call the function to create the message_attachments bucket
SELECT create_bucket_if_not_exists('message_attachments', true);
