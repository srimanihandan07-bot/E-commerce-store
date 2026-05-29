import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Invalid token' });

    if (req.method === 'GET') {
      let { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      // Auto-create profile if it doesn't exist (e.g. for Google Auth or newly registered users)
      if (!profile) {
        const fallbackName = user.user_metadata?.full_name || user.email.split('@')[0];
        const fallbackAvatar = user.user_metadata?.avatar_url || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60`;
        
        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            email: user.email,
            full_name: fallbackName,
            role: 'user',
            avatar_url: fallbackAvatar,
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        if (insertError) throw insertError;
        profile = newProfile;
      }

      return res.status(200).json(profile);
    }

    if (req.method === 'PUT') {
      const { full_name, avatar_url } = req.body;
      const { data: updatedProfile, error: updateError } = await supabase
        .from('profiles')
        .update({
          full_name,
          avatar_url,
        })
        .eq('id', user.id)
        .select()
        .single();

      if (updateError) throw updateError;
      return res.status(200).json(updatedProfile);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Profile API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
