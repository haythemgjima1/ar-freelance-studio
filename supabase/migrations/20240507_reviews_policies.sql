
-- Reviews table policies
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Grant access for authenticated users
CREATE POLICY "Enable read access for all users" 
ON public.reviews FOR SELECT 
TO authenticated 
USING (true);

-- Allow clients to insert reviews
CREATE POLICY "Enable insert for clients" 
ON public.reviews FOR INSERT 
TO authenticated 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'client'
  )
);

-- Allow users to update their own reviews
CREATE POLICY "Enable update for users who created the review" 
ON public.reviews FOR UPDATE 
TO authenticated 
USING (reviewer_id = auth.uid())
WITH CHECK (reviewer_id = auth.uid());

-- Allow users to delete their own reviews
CREATE POLICY "Enable delete for users who created the review" 
ON public.reviews FOR DELETE 
TO authenticated 
USING (reviewer_id = auth.uid());
