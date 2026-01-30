import React, { useState } from 'react';
import { Member } from '../types';
import { Search, Filter, MoreHorizontal, UserPlus, X, Loader2, QrCode } from 'lucide-react';

interface MembersViewProps {
  members: Member[];
  onAddMember: (member: { full_name: string; email: string }) => Promise<void>;
}

const MembersView: React.FC<MembersViewProps> = ({ members, onAddMember }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newMemberData, setNewMemberData] = useState({ full_name: '', email: '' });
  const [successData, setSuccessData] = useState<null | { walletUrl: string }>(null);

  const filteredMembers = members.filter(m => 
    m.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberData.full_name || !newMemberData.email) return;

    setIsSubmitting(true);
    try {
      await onAddMember(newMemberData);
      // Simulate success response containing the URL
      setSuccessData({ walletUrl: '#' }); 
    } catch (error) {
      console.error(error);
      alert('Failed to add member');
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSuccessData(null);
    setNewMemberData({ full_name: '', email: '' });
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Members</h1>
          <p className="text-gray-500">Manage loyalty program members</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center space-x-2"
        >
          <UserPlus size={18} />
          <span>Add Member</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text"
              placeholder="Search members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700">
            <Filter size={18} />
            <span>Filter</span>
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">PassSlot ID</th>
                <th className="px-6 py-4">Joined</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                        {member.full_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{member.full_name}</p>
                        <p className="text-sm text-gray-500">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
                      ${member.tier === 'Gold' ? 'bg-amber-50 text-amber-700 border-amber-200' : 
                        member.tier === 'Silver' ? 'bg-slate-50 text-slate-700 border-slate-200' : 
                        'bg-orange-50 text-orange-800 border-orange-200'
                      }`}>
                      {member.tier}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">{member.passslot_id}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(member.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreHorizontal size={20} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No members found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900">
                {successData ? 'Pass Generated!' : 'New Member Registration'}
              </h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6">
              {successData ? (
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <QrCode size={32} />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900">Member Added Successfully</h4>
                  <p className="text-gray-500 text-sm">
                    A mobile wallet pass has been generated for <strong>{newMemberData.full_name}</strong>.
                  </p>
                  <div className="pt-4 flex flex-col gap-2">
                    <button onClick={() => alert('This would open the Apple Wallet URL')} className="w-full py-2.5 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2">
                      <svg viewBox="0 0 512 512" width="18" height="18" fill="white"><path d="M360.8 77.2c21.8-26.6 36.4-63.6 32.4-101.3-31.5 1.3-69.6 20.9-92.2 47.1-20.2 23.2-37.9 60.5-33.1 96.1 35.1 2.7 71-17.6 92.9-41.9zm-268.2 263.6c14.2 20.7 48.7 70.9 91.4 71.3 23.3.3 32.1-16 60.2-16.2 27.9-.2 36.3 16.2 60.5 15.7 24.8-.5 54.4-44.5 73.9-72.9-41.2-24.8-45.7-85.5-3.3-109.9-10.4-26-44.2-44.1-75.1-44.8-29.2-.5-57.8 17.5-72.7 17.5-15.5 0-41.1-17-59.5-17.5-44.9-1.1-86.8 26.6-109.7 67.5-24.6 42.6-6.4 126.3 34.3 189.2z"/></svg>
                      Add to Apple Wallet
                    </button>
                     <button onClick={() => alert('This would open the Google Pay URL')} className="w-full py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                      <svg viewBox="0 0 24 24" width="18" height="18"><path fill="#EA4335" d="M5.266 9.778l-2.92-2.33C1.077 8.525.438 10.153.438 11.96c0 1.933.727 3.666 2.012 4.975l2.905-2.533c-.347-.704-.543-1.503-.543-2.342 0-.825.196-1.638.454-2.282z"/><path fill="#34A853" d="M12.001 22.8c2.903 0 5.61-1.022 7.688-2.738l-2.613-2.673c-1.353.95-3.082 1.543-5.075 1.543-3.952 0-7.398-2.616-8.62-6.24l-2.905 2.533c1.922 4.09 5.965 6.575 10.525 6.575z"/><path fill="#FBBC05" d="M22.067 9.873c.123.83.187 1.684.187 2.555 0 1.056-.11 2.08-.314 3.072l-2.755-2.235c.08-.276.126-.566.126-.867 0-1.874-1.39-3.41-3.262-3.835l2.21-3.342c2.254 1.11 3.808 3.513 3.808 4.652z"/><path fill="#4285F4" d="M12.001 5.378c2.09 0 4.008.775 5.522 2.045l2.793-2.793C17.92 2.583 15.118 1.2 12.001 1.2c-4.56 0-8.603 2.485-10.525 6.575L4.381 10.3c1.222-3.624 4.668-6.24 8.62-6.24l-1 1.318z"/></svg>
                      Save to GPay
                    </button>
                  </div>
                  <button onClick={closeModal} className="text-emerald-600 text-sm font-medium hover:underline mt-2">
                    Close and return to list
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={newMemberData.full_name}
                      onChange={(e) => setNewMemberData({...newMemberData, full_name: e.target.value})}
                      placeholder="e.g. Scottie Scheffler"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={newMemberData.email}
                      onChange={(e) => setNewMemberData({...newMemberData, email: e.target.value})}
                      placeholder="scottie@pga.com"
                    />
                  </div>
                  
                  <div className="bg-blue-50 p-3 rounded-lg flex gap-3 text-sm text-blue-700">
                    <QrCode size={20} className="shrink-0 mt-0.5" />
                    <p>This will automatically generate a mobile wallet pass via PassSlot and email it to the member.</p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full py-2.5 rounded-lg font-medium text-white flex items-center justify-center gap-2 transition-all
                        ${isSubmitting ? 'bg-emerald-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 shadow-md'}
                      `}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>Generating Pass...</span>
                        </>
                      ) : (
                        <span>Generate Pass & Add Member</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MembersView;
