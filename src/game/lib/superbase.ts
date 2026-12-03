import { createClient } from '@supabase/supabase-js';
import type { HighScore } from '../constants';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
}
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getHighScores(limit = 10): Promise<HighScore[]> {
    const { data, error } = await supabase
        .from('high_scores')
        .select('id, player_name, score, mode, unlocked_secret, created_at')
        .order('score', { ascending: false })
        .limit(limit);

    if (error) throw error;
    return (data ?? []) as HighScore[];
}

export async function submitScore(
    playerName: string,
    score: number,
    mode: 'normal' | 'secret',
    unlockedSecret: boolean,
): Promise<void> {
    const { error } = await supabase.from('high_scores').insert({
        player_name: playerName,
        score,
        mode,
        unlocked_secret: unlockedSecret,
    });

    if (error) throw error;
}

\r\n