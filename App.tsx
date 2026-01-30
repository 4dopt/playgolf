import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import DashboardView from './components/DashboardView';
import MembersView from './components/MembersView';
import NotificationsView from './components/NotificationsView';
import SchemaView from './components/SchemaView';
import { Club, Member, NotificationLog, View } from './types';

// Mock Data
const MOCK_CLUBS: Club[] = [
  {
    id: 'c1',
    business_name: 'Pine Valley Golf Club',
    slug: 'pine-valley',
    passslot_template_id: 'ps_temp_123',
    passslot_api_key: 'pk_live_123',
  },
  {
    id: 'c2',
    business_name: 'Cypress Point Club',
    slug: 'cypress-point',
    passslot_template_id: 'ps_temp_456',
    passslot_api_key: 'pk_live_456',
  },
];

const MOCK_MEMBERS: Record<string, Member[]> = {
  'c1': [
    { id: 'm1', club_id: 'c1', full_name: 'Tiger Woods', email: 'tiger@goat.com', passslot_id: 'ps_m_1', created_at: '2023-01-15T10:00:00Z', tier: 'Gold' },
    { id: 'm2', club_id: 'c1', full_name: 'Rory McIlroy', email: 'rory@pga.com', passslot_id: 'ps_m_2', created_at: '2023-02-20T14:30:00Z', tier: 'Gold' },
    { id: 'm3', club_id: 'c1', full_name: 'John Smith', email: 'john.s@example.com', passslot_id: 'ps_m_3', created_at: '2023-03-10T09:15:00Z', tier: 'Silver' },
    { id: 'm4', club_id: 'c1', full_name: 'Alice Cooper', email: 'alice@rock.com', passslot_id: 'ps_m_4', created_at: '2023-05-05T16:45:00Z', tier: 'Bronze' },
  ],
  'c2': [
    { id: 'm5', club_id: 'c2', full_name: 'Jack Nicklaus', email: 'jack@bear.com', passslot_id: 'ps_m_5', created_at: '2023-01-10T11:20:00Z', tier: 'Gold' },
    { id: 'm6', club_id: 'c2', full_name: 'Phil Mickelson', email: 'phil@lefty.com', passslot_id: 'ps_m_6', created_at: '2023-04-12T13:00:00Z', tier: 'Silver' },
  ]
};

const MOCK_LOGS: Record<string, NotificationLog[]> = {
  'c1': [
    { id: 'l1', club_id: 'c1', message_body: 'Course closed for maintenance on Monday.', sent_at: '2023-10-25T08:00:00Z', recipient_count: 150 },
    { id: 'l2', club_id: 'c1', message_body: 'New Pro Shop items have arrived!', sent_at: '2023-10-20T15:30:00Z', recipient_count: 148 },
  ],
  'c2': [
    { id: 'l3', club_id: 'c2', message_body: 'Tournament registration is now open.', sent_at: '2023-10-28T09:00:00Z', recipient_count: 200 },
  ]
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [currentClub, setCurrentClub] = useState<Club>(MOCK_CLUBS[0]);
  
  // State for data to simulate database
  const [members, setMembers] = useState<Member[]>([]);
  const [logs, setLogs] = useState<NotificationLog[]>([]);

  // Load club specific data when club changes
  useEffect(() => {
    setMembers(MOCK_MEMBERS[currentClub.id] || []);
    setLogs(MOCK_LOGS[currentClub.id] || []);
  }, [currentClub]);

  const handleSendNotification = (message: string) => {
    const newLog: NotificationLog = {
      id: `l_${Date.now()}`,
      club_id: currentClub.id,
      message_body: message,
      sent_at: new Date().toISOString(),
      recipient_count: members.length,
    };
    
    // Update local state (mock DB update)
    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);
    
    // In a real app, we would update MOCK_LOGS or POST to backend here
    MOCK_LOGS[currentClub.id] = updatedLogs;
  };

  const handleAddMember = async (memberData: { full_name: string; email: string }) => {
    // Simulate API call delay for "Serverless Function"
    await new Promise(resolve => setTimeout(resolve, 1500));

    const newMember: Member = {
      id: `m_${Date.now()}`,
      club_id: currentClub.id,
      full_name: memberData.full_name,
      email: memberData.email,
      passslot_id: `ps_${Math.random().toString(36).substring(7)}`,
      created_at: new Date().toISOString(),
      tier: 'Bronze'
    };

    const updatedMembers = [newMember, ...members];
    setMembers(updatedMembers);
    MOCK_MEMBERS[currentClub.id] = updatedMembers;
  };

  return (
    <Layout 
      currentView={currentView} 
      setCurrentView={setCurrentView}
      clubs={MOCK_CLUBS}
      currentClub={currentClub}
      onSwitchClub={setCurrentClub}
    >
      {currentView === 'dashboard' && (
        <DashboardView club={currentClub} members={members} logs={logs} />
      )}
      {currentView === 'members' && (
        <MembersView members={members} onAddMember={handleAddMember} />
      )}
      {currentView === 'notifications' && (
        <NotificationsView club={currentClub} logs={logs} onSend={handleSendNotification} />
      )}
      {currentView === 'schema' && (
        <SchemaView />
      )}
    </Layout>
  );
};

export default App;
