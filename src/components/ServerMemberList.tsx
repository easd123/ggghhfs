import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import { useStore } from '../lib/store';
import { Shield, ShieldAlert, UserMinus, UserPlus } from 'lucide-react';
import { cn } from '../lib/utils';
import toast from 'react-hot-toast';

export function ServerMemberList({ serverId }: { serverId: string }) {
  const { currentUserId } = useStore();
  const server = useLiveQuery(() => db.servers.get(serverId), [serverId]);
  const members = useLiveQuery(async () => {
    const mems = await db.serverMembers.where('serverId').equals(serverId).toArray();
    const userIds = mems.map(m => m.userId);
    const users = await db.users.where('id').anyOf(userIds).toArray();
    
    return mems.map(m => {
       const user = users.find(u => u.id === m.userId);
       return { ...m, user };
    }).filter(m => m.user);
  }, [serverId]) || [];

  const handleKick = async (memberId: number) => {
     if (server?.ownerId !== currentUserId) return;
     if (!confirm("Are you sure you want to kick this member?")) return;
     await db.serverMembers.delete(memberId);
     toast.success("Member kicked");
  };

  if (!server) return null;

  const owner = members.find(m => m.role === 'owner' || m.userId === server.ownerId);
  const others = members.filter(m => m.role !== 'owner' && m.userId !== server.ownerId);

  return (
    <div className="w-60 bg-[#2b2d31] flex flex-col h-full border-l border-[#1e1f22]">
      <div className="p-4 flex-1 overflow-y-auto scrollbar-hide">
         {server.ownerId === currentUserId && (
           <button onClick={() => {
              const { setIsInviteModalOpen } = useStore.getState();
              setIsInviteModalOpen(true);
           }} className="w-full flex items-center justify-center space-x-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 p-2 rounded mb-4 text-sm font-medium transition-colors">
             <UserPlus size={16} />
             <span>Add People</span>
           </button>
         )}
         <h3 className="text-xs font-semibold uppercase text-gray-400 mb-2">Host - 1</h3>
         {owner && owner.user && (
           <div className="flex items-center justify-between p-2 rounded hover:bg-[#35373c] group">
              <div className="flex items-center space-x-2">
                 <div className="relative">
                   <img src={owner.user.avatar} className="w-8 h-8 rounded-full bg-gray-600 object-cover" />
                   <div className={cn("absolute bottom-0 right-0 w-3 h-3 border-2 border-[#2b2d31] rounded-full", owner.user.status === 'online' ? 'bg-emerald-500' : 'bg-gray-500')} />
                 </div>
                 <span className="text-gray-300 font-medium truncate">{owner.user.displayName}</span>
              </div>
              <span className="text-[10px] uppercase font-bold text-yellow-500 bg-yellow-500/10 px-1.5 py-0.5 rounded">Host</span>
           </div>
         )}
         
         <h3 className="text-xs font-semibold uppercase text-gray-400 mt-6 mb-2">Members - {others.length}</h3>
         <div className="space-y-1">
           {others.map(m => m.user && (
             <div key={m.id} className="flex items-center justify-between p-2 rounded hover:bg-[#35373c] group">
                <div className="flex items-center space-x-2">
                   <div className="relative">
                     <img src={m.user.avatar} className="w-8 h-8 rounded-full bg-gray-600 object-cover" />
                     <div className={cn("absolute bottom-0 right-0 w-3 h-3 border-2 border-[#2b2d31] rounded-full", m.user.status === 'online' ? 'bg-emerald-500' : 'bg-gray-500')} />
                   </div>
                   <span className="text-gray-400 group-hover:text-gray-300 font-medium truncate">{m.user.displayName}</span>
                </div>
                {server.ownerId === currentUserId && (
                  <button onClick={() => handleKick(m.id!)} className="hidden group-hover:block text-gray-500 hover:text-red-500">
                    <UserMinus size={14} />
                  </button>
                )}
             </div>
           ))}
         </div>
      </div>
    </div>
  );
}
