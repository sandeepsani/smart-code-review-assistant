'use client';

import { useState } from 'react';
import { Save, Key, Github, Bell, Shield } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function SettingsPage() {
    const [saved, setSaved] = useState(false);
    const [settings, setSettings] = useState({
        githubToken: '',
        openaiKey: '',
        maxTokensPerDay: 100000,
        autoReview: false,
        notifications: true,
    });

    function handleSave() {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        // In production, this would save to backend/local storage
    }

    return (
        <div className="space-y-8 animate-fade-in max-w-4xl">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold">Settings</h1>
                <p className="text-white/50 mt-1">Configure your API keys and preferences</p>
            </div>

            {/* API Keys */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Key className="w-5 h-5 text-primary-400" />
                        API Keys
                    </CardTitle>
                    <CardDescription>
                        Configure your GitHub and OpenAI API keys for full functionality.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                            <Github className="w-4 h-4" />
                            GitHub Personal Access Token
                        </label>
                        <input
                            type="password"
                            value={settings.githubToken}
                            onChange={(e) => setSettings({ ...settings, githubToken: e.target.value })}
                            placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                            className="input-field"
                        />
                        <p className="text-xs text-white/40 mt-2">
                            Required scopes: repo, read:user.
                            <a
                                href="https://github.com/settings/tokens/new?scopes=repo,read:user"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary-400 hover:underline ml-1"
                            >
                                Create token →
                            </a>
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                            <Shield className="w-4 h-4" />
                            OpenAI API Key
                        </label>
                        <input
                            type="password"
                            value={settings.openaiKey}
                            onChange={(e) => setSettings({ ...settings, openaiKey: e.target.value })}
                            placeholder="sk-xxxxxxxxxxxxxxxxxxxx"
                            className="input-field"
                        />
                        <p className="text-xs text-white/40 mt-2">
                            Required for AI code analysis.
                            <a
                                href="https://platform.openai.com/api-keys"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary-400 hover:underline ml-1"
                            >
                                Get API key →
                            </a>
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Usage Limits */}
            <Card>
                <CardHeader>
                    <CardTitle>Usage Limits</CardTitle>
                    <CardDescription>
                        Control your daily token usage to manage costs.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Max Tokens Per Day
                        </label>
                        <input
                            type="number"
                            value={settings.maxTokensPerDay}
                            onChange={(e) => setSettings({ ...settings, maxTokensPerDay: parseInt(e.target.value) })}
                            className="input-field w-48"
                        />
                        <p className="text-xs text-white/40 mt-2">
                            Estimated cost: ~${((settings.maxTokensPerDay / 1000000) * 0.15).toFixed(3)}/day with GPT-4o-mini
                        </p>
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Auto-review new PRs</p>
                            <p className="text-sm text-white/50">Automatically review when PRs are opened</p>
                        </div>
                        <button
                            onClick={() => setSettings({ ...settings, autoReview: !settings.autoReview })}
                            className={`w-12 h-6 rounded-full transition-colors ${settings.autoReview ? 'bg-primary-500' : 'bg-white/20'
                                }`}
                        >
                            <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${settings.autoReview ? 'translate-x-6' : 'translate-x-0.5'
                                }`} />
                        </button>
                    </div>
                </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bell className="w-5 h-5 text-primary-400" />
                        Notifications
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Email notifications</p>
                            <p className="text-sm text-white/50">Receive alerts for high-severity issues</p>
                        </div>
                        <button
                            onClick={() => setSettings({ ...settings, notifications: !settings.notifications })}
                            className={`w-12 h-6 rounded-full transition-colors ${settings.notifications ? 'bg-primary-500' : 'bg-white/20'
                                }`}
                        >
                            <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${settings.notifications ? 'translate-x-6' : 'translate-x-0.5'
                                }`} />
                        </button>
                    </div>
                </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex items-center gap-4">
                <Button onClick={handleSave} size="lg">
                    <Save className="w-4 h-4" />
                    {saved ? 'Saved!' : 'Save Settings'}
                </Button>
                <span className="text-sm text-white/40">
                    Settings are stored locally in demo mode
                </span>
            </div>
        </div>
    );
}
