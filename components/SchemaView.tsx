import React, { useState } from 'react';
import { Copy, Check, Database, Code2 } from 'lucide-react';

const SchemaView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sql' | 'node'>('sql');
  const [copied, setCopied] = useState(false);

  const sqlCode = `-- Multi-tenant Golf Loyalty SaaS Schema

-- 1. Clubs Table (Tenants)
create table clubs (
  id uuid default gen_random_uuid() primary key,
  business_name text not null,
  slug text not null unique,
  passslot_template_id text,
  passslot_api_key text,
  created_at timestamp with time zone default now()
);

-- 2. Members Table
create table members (
  id uuid default gen_random_uuid() primary key,
  club_id uuid references clubs(id) on delete cascade not null,
  full_name text not null,
  email text not null,
  passslot_id text,
  tier text check (tier in ('Bronze', 'Silver', 'Gold')) default 'Bronze',
  created_at timestamp with time zone default now()
);

-- 3. Notifications Log Table
create table notifications_log (
  id uuid default gen_random_uuid() primary key,
  club_id uuid references clubs(id) on delete cascade not null,
  message_body text not null,
  sent_at timestamp with time zone default now(),
  recipient_count integer default 0
);

-- 4. Row Level Security (RLS) Setup
alter table clubs enable row level security;
alter table members enable row level security;
alter table notifications_log enable row level security;

-- Policy: Managers can only view/update their own club's data.
-- Assumes auth.uid() is linked to a manager_profiles table with a club_id
-- OR custom claims in the JWT.

create policy "Managers can view own club details"
on clubs for select
using ( id = (select club_id from manager_profiles where user_id = auth.uid()) );

create policy "Managers can view members of their club"
on members for all
using ( club_id = (select club_id from manager_profiles where user_id = auth.uid()) );

create policy "Managers can view logs of their club"
on notifications_log for select
using ( club_id = (select club_id from manager_profiles where user_id = auth.uid()) );
`;

  const nodeCode = `// /api/register-member.js (Vercel Serverless Function)
import { createClient } from '@supabase/supabase-js';
import fetch from 'node-fetch'; // npm install node-fetch

// Initialize Supabase Client (Environmental Variables)
const supabase = createClient(
  process.env.SUPABASE_URL, 
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  // CORS Handling (Optional for public access)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { full_name, email, club_slug } = req.body;

  // Validation
  if (!full_name || !email || !club_slug) {
    return res.status(400).json({ error: 'Missing required fields: full_name, email, club_slug' });
  }

  try {
    // 1. Fetch Club Configuration (API Key & Template ID)
    const { data: club, error: clubError } = await supabase
      .from('clubs')
      .select('id, passslot_template_id, passslot_api_key')
      .eq('slug', club_slug)
      .single();

    if (clubError || !club) {
      throw new Error('Club not found or configuration invalid.');
    }

    // 2. Call PassSlot API to create the pass
    // Docs: https://api.passslot.com/v1/passes/
    const passSlotResponse = await fetch('https://api.passslot.com/v1/passes', {
      method: 'POST',
      headers: {
        'Authorization': \`Basic \${Buffer.from(club.passslot_api_key + ':').toString('base64')}\`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        templateId: club.passslot_template_id,
        values: {
          'Name': full_name,
          'Email': email,
          // Add other dynamic fields mapped in PassSlot
          'MemberSince': new Date().getFullYear().toString()
        }
      })
    });

    if (!passSlotResponse.ok) {
      const errorText = await passSlotResponse.text();
      console.error('PassSlot Error:', errorText);
      throw new Error('Failed to generate pass with provider.');
    }

    const passData = await passSlotResponse.json();
    
    // 3. Insert Member Record into Supabase
    const { data: member, error: memberError } = await supabase
      .from('members')
      .insert([
        {
          club_id: club.id,
          full_name: full_name,
          email: email,
          passslot_id: passData.id, // ID returned from PassSlot
          tier: 'Bronze'
        }
      ])
      .select()
      .single();

    if (memberError) {
      throw new Error(\`Database Error: \${memberError.message}\`);
    }

    // 4. Return Success Response with Wallet URLs
    return res.status(200).json({
      success: true,
      member_id: member.id,
      apple_wallet_url: passData.url, // Standard PassSlot URL
      google_pay_url: passData.googlePayUrl || passData.url 
    });

  } catch (error) {
    console.error('Serverless Function Error:', error);
    return res.status(500).json({ 
      error: 'Internal Server Error', 
      details: error.message 
    });
  }
}`;

  const handleCopy = () => {
    const textToCopy = activeTab === 'sql' ? sqlCode : nodeCode;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">System Architecture</h1>
        <p className="text-gray-500">Backend specifications and serverless definitions.</p>
      </div>

      <div className="bg-slate-900 rounded-xl shadow-lg overflow-hidden border border-slate-800">
        <div className="flex items-center justify-between px-4 bg-slate-800 border-b border-slate-700">
          <div className="flex">
            <button
                onClick={() => setActiveTab('sql')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                    ${activeTab === 'sql' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
                <Database size={16} />
                Database Schema (SQL)
            </button>
            <button
                onClick={() => setActiveTab('node')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                    ${activeTab === 'node' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
                <Code2 size={16} />
                Pass Generator (Node.js)
            </button>
          </div>
          <button 
            onClick={handleCopy}
            className="flex items-center space-x-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy Code'}</span>
          </button>
        </div>
        
        <div className="p-6 overflow-x-auto relative">
          <pre className="text-sm font-mono leading-relaxed">
            {activeTab === 'sql' ? (
                <code className="text-emerald-100">{sqlCode}</code>
            ) : (
                <code className="text-blue-100">{nodeCode}</code>
            )}
          </pre>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {activeTab === 'sql' ? (
          <>
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Multi-Tenancy</h3>
                <p className="text-sm text-gray-500">
                    Data isolation is enforced via RLS policies on the `club_id` foreign key. Each manager's session is restricted to their assigned club ID.
                </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Supabase Auth</h3>
                <p className="text-sm text-gray-500">
                    The schema assumes integration with Supabase Auth. The `auth.uid()` function is used to securely identify the requesting user.
                </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Foreign Keys</h3>
                <p className="text-sm text-gray-500">
                   Cascading deletes ensure that if a club is removed, all associated member data and logs are automatically cleaned up.
                </p>
            </div>
          </>
        ) : (
          <>
             <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Vercel & Edge</h3>
                <p className="text-sm text-gray-500">
                    Designed as a Serverless Function (Lambda). It scales automatically and runs only when a new member is registered.
                </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">API Security</h3>
                <p className="text-sm text-gray-500">
                   PassSlot API keys are fetched server-side from Supabase, ensuring they are never exposed to the client browser.
                </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Transaction Safety</h3>
                <p className="text-sm text-gray-500">
                    The member is only inserted into the database after a successful pass generation, preventing "zombie" records without passes.
                </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SchemaView;