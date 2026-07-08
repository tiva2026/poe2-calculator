import type { Metadata } from 'next';
import CopilotClient from './CopilotClient';

export const metadata: Metadata = {
  title: 'AI Build Copilot | PoE2 Build Recommender - Path of Exile 2',
  description: 'Describe your playstyle and get 3 personalized PoE2 build recommendations with passive tree nodes, core skills, gear keywords, and leveling paths.',
  keywords: 'poe2 build recommender, path of exile 2 ai build, poe2 build copilot, poe2 build guide',
};

export default function CopilotPage() {
  return <CopilotClient />;
}
