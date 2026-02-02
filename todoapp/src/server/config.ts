import { readFile } from 'fs/promises';
import { homedir } from 'os';
import { join } from 'path';
import type { LLMProfile } from '@/types';

const PROFILE_PATH = join(homedir(), '.llxprt/profiles/syntheticglm47.json');
const KEY_PATH = join(homedir(), '.llxprt/keys/.synthetic_key');

let cachedProfile: LLMProfile | null = null;
let cachedApiKey: string | null = null;

/**
 * Load LLM profile configuration
 */
export async function loadProfile(): Promise<LLMProfile> {
  if (cachedProfile) return cachedProfile;

  try {
    const content = await readFile(PROFILE_PATH, 'utf-8');
    const profile = JSON.parse(content);
    
    // Extract baseUrl from ephemeralSettings if not at top level
    const baseUrl = profile.baseUrl || profile.ephemeralSettings?.['base-url'];
    const model = profile.model;
    
    // Validate required fields
    if (!baseUrl || !model) {
      throw new Error('Profile missing required fields: baseUrl (or ephemeralSettings.base-url), model');
    }

    // Extract temperature from modelParams if present
    const temperature = profile.modelParams?.temperature ?? profile.temperature ?? 0.7;

    cachedProfile = {
      name: profile.name || 'default',
      baseUrl: baseUrl,
      model: model,
      maxTokens: profile.ephemeralSettings?.['context-limit'] || profile.maxTokens || 4096,
      temperature: temperature,
    };

    return cachedProfile;
  } catch (error) {
    throw new Error(`Failed to load LLM profile from ${PROFILE_PATH}: ${error}`);
  }
}

/**
 * Load API key from file
 */
export async function loadApiKey(): Promise<string> {
  if (cachedApiKey) return cachedApiKey;

  try {
    const key = await readFile(KEY_PATH, 'utf-8');
    cachedApiKey = key.trim();
    return cachedApiKey;
  } catch (error) {
    throw new Error(`Failed to load API key from ${KEY_PATH}: ${error}`);
  }
}

/**
 * Clear cached config (for testing or reloading)
 */
export function clearConfigCache(): void {
  cachedProfile = null;
  cachedApiKey = null;
}
