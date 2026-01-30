import React, { useState } from 'react';
import { Club, NotificationLog } from '../types';
import { Send, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { generateCampaignContent } from '../services/geminiService';

interface NotificationsViewProps {
  club: Club;
  logs: NotificationLog[];
  onSend: (message: string) => void;
}

const NotificationsView: React.FC<NotificationsViewProps> = ({ club, logs, onSend }) => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Professional');
  const [generatedContent, setGeneratedContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleGenerate = async () => {
    if (!topic) return;
    setIsGenerating(true);
    try {
      const content = await generateCampaignContent(club.business_name, topic, tone);
      setGeneratedContent(content);
    } catch (e) {
      setGeneratedContent("Error generating content. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSend = () => {
    if(!generatedContent) return;
    setIsSending(true);
    setTimeout(() => {
        onSend(generatedContent);
        setGeneratedContent('');
        setTopic('');
        setIsSending(false);
    }, 1000);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* Compose Section */}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500">Engage members with AI-powered messaging</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
                <Sparkles className="text-emerald-500" size={20}/>
                AI Composer
            </h2>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Topic / Promotion</label>
                    <input 
                        type="text" 
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="e.g. Weekend special on Pro V1s"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tone</label>
                    <select 
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                    >
                        <option>Professional</option>
                        <option>Exciting</option>
                        <option>Casual</option>
                        <option>Urgent</option>
                        <option>Humorous</option>
                    </select>
                </div>

                <button 
                    onClick={handleGenerate}
                    disabled={isGenerating || !topic}
                    className={`w-full py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-all
                        ${isGenerating || !topic
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                            : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md hover:shadow-lg'}
                    `}
                >
                    {isGenerating ? 'Drafting...' : 'Generate Draft'}
                    {!isGenerating && <Sparkles size={16} />}
                </button>
            </div>

            <div className="pt-4 border-t border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-2">Message Preview</label>
                <textarea 
                    value={generatedContent}
                    onChange={(e) => setGeneratedContent(e.target.value)}
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none resize-none bg-gray-50"
                    placeholder="AI generated content will appear here..."
                />
            </div>

            <div className="flex justify-end">
                <button 
                    onClick={handleSend}
                    disabled={!generatedContent || isSending}
                    className={`px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors
                         ${!generatedContent || isSending ? 'bg-gray-200 text-gray-400' : 'bg-blue-600 text-white hover:bg-blue-700'}
                    `}
                >
                    {isSending ? 'Sending...' : 'Send to Members'}
                    <Send size={16} />
                </button>
            </div>
        </div>
      </div>

      {/* History Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">History Log</h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[calc(100vh-200px)]">
            <div className="overflow-y-auto p-4 space-y-4 flex-1">
                {logs.length === 0 ? (
                    <div className="text-center text-gray-400 py-10">
                        <p>No notifications sent yet.</p>
                    </div>
                ) : (
                    logs.map((log) => (
                        <div key={log.id} className="p-4 rounded-lg border border-gray-100 bg-gray-50 hover:bg-white hover:shadow-sm transition-all group">
                            <div className="flex items-start justify-between mb-2">
                                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full uppercase">
                                    Broadcast
                                </span>
                                <span className="text-xs text-gray-400">
                                    {new Date(log.sent_at).toLocaleString()}
                                </span>
                            </div>
                            <p className="text-gray-800 text-sm mb-3 leading-relaxed">
                                {log.message_body}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                                <div className="flex items-center gap-1">
                                    <CheckCircle2 size={14} className="text-emerald-500"/>
                                    <span>Sent to {log.recipient_count} members</span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsView;
