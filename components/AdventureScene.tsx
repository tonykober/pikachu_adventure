
import React from 'react';
import { GameState, Enemy, PlayerBase, DamageLog } from '../types';
import { Icon } from './Icon';
import { HPDisplay } from './HPDisplay';

interface AdventureSceneProps {
    gameState: GameState;
    enemies: Enemy[];
    player: PlayerBase;
    damages: DamageLog[];
    needsResume: boolean;
    setNeedsResume: (val: boolean) => void;
    activeEnemyUid: string | null;
    playerAction: 'idle' | 'attacking';
}

export const AdventureScene: React.FC<AdventureSceneProps> = ({ 
    gameState, enemies, player, damages, needsResume, setNeedsResume, activeEnemyUid, playerAction 
}) => {
    return (
        <div className="h-48 adventure-bg relative flex items-center justify-center px-4 overflow-hidden shrink-0 shadow-inner border-b-2 border-slate-900/50">
            {/* Parallax Backgrounds */}
            <div className={`absolute top-0 left-0 w-[200%] h-full flex scroll-clouds ${gameState === 'walking' && !needsResume ? '' : 'paused'} z-0 pointer-events-none`}>
                <div className="w-1/2 h-full relative">
                        <div className="cloud" style={{top: '15%', left: '10%'}}></div>
                        <div className="cloud" style={{top: '25%', left: '60%'}}></div>
                        <div className="cloud" style={{top: '10%', left: '85%', transform: 'scale(0.8)'}}></div>
                </div>
                <div className="w-1/2 h-full relative">
                        <div className="cloud" style={{top: '15%', left: '10%'}}></div>
                        <div className="cloud" style={{top: '25%', left: '60%'}}></div>
                        <div className="cloud" style={{top: '10%', left: '85%', transform: 'scale(0.8)'}}></div>
                </div>
            </div>

            <div className={`absolute bottom-0 left-0 w-[200%] h-full flex items-end scroll-mountains ${gameState === 'walking' && !needsResume ? '' : 'paused'} z-1 pointer-events-none`}>
                    <div className="w-1/2 h-full relative">
                        <div className="mountain-container">
                        <div className="mountain" style={{left: '5%', transform: 'scale(0.8)', borderBottomColor: '#94a3b8'}}></div>
                        <div className="mountain" style={{left: '25%', transform: 'scale(1.3)', zIndex: 0, borderBottomColor: '#64748b'}}></div>
                        <div className="mountain" style={{left: '60%', transform: 'scale(1.1)', zIndex: 1, borderBottomColor: '#475569'}}></div>
                        <div className="mountain" style={{left: '85%', transform: 'scale(0.9)', zIndex: 0, borderBottomColor: '#94a3b8'}}></div>
                        </div>
                    </div>
                    <div className="w-1/2 h-full relative">
                        <div className="mountain-container">
                        <div className="mountain" style={{left: '5%', transform: 'scale(0.8)', borderBottomColor: '#94a3b8'}}></div>
                        <div className="mountain" style={{left: '25%', transform: 'scale(1.3)', zIndex: 0, borderBottomColor: '#64748b'}}></div>
                        <div className="mountain" style={{left: '60%', transform: 'scale(1.1)', zIndex: 1, borderBottomColor: '#475569'}}></div>
                        <div className="mountain" style={{left: '85%', transform: 'scale(0.9)', zIndex: 0, borderBottomColor: '#94a3b8'}}></div>
                        </div>
                    </div>
            </div>
            
            <div className={`absolute bottom-0 left-0 w-[200%] h-1/2 flex scroll-ground ${gameState === 'walking' && !needsResume ? '' : 'paused'} z-2 pointer-events-none`}>
                <div className="w-1/2 h-full relative">
                    <div className="stone" style={{left: '10%', top: '60%', width: '12px', height: '8px'}}></div>
                    <div className="stone" style={{left: '35%', top: '30%', width: '8px', height: '6px'}}></div>
                    <div className="stone" style={{left: '65%', top: '70%', width: '14px', height: '10px'}}></div>
                    <div className="stone" style={{left: '85%', top: '40%', width: '10px', height: '7px'}}></div>
                </div>
                <div className="w-1/2 h-full relative">
                    <div className="stone" style={{left: '10%', top: '60%', width: '12px', height: '8px'}}></div>
                    <div className="stone" style={{left: '35%', top: '30%', width: '8px', height: '6px'}}></div>
                    <div className="stone" style={{left: '65%', top: '70%', width: '14px', height: '10px'}}></div>
                    <div className="stone" style={{left: '85%', top: '40%', width: '10px', height: '7px'}}></div>
                </div>
            </div>

            {needsResume && (
                <div className="absolute inset-0 bg-black/60 z-40 flex items-center justify-center backdrop-blur-[2px]">
                    <button 
                        onClick={() => setNeedsResume(false)}
                        className="resume-btn-anim bg-amber-400 text-amber-900 font-black px-8 py-3 rounded-full border-4 border-white habby-btn-shadow flex items-center gap-2 transform active:scale-95 transition-all"
                    >
                        <Icon name="Play" size={24} /> 繼續冒險
                    </button>
                </div>
            )}

            {/* Combat / Adventure Content */}
            {gameState === 'combat' && enemies.length > 0 ? (
                <div className={`w-full flex justify-between items-end relative z-10 ${needsResume ? 'opacity-40' : ''}`}>
                    {/* Player */}
                    <div className="flex flex-col items-center w-1/3 relative z-10 translate-y-4">
                        <div className="relative">
                            <div className={playerAction === 'attacking' ? 'animate-attack-right' : (damages.some(d => d.side === 'player' && !d.isMiss) ? 'animate-hit-shake' : 'floating-wrapper')}><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png" className="w-24 h-24 object-contain drop-shadow-lg scale-x-[-1]" alt="Pikachu" /></div>
                            {damages.filter(d => d.side === 'player').map(d => <div key={d.id} className={`damage-number top-0 ${d.isMiss ? 'text-blue-400 text-sm' : 'text-red-500'}`}>{d.isMiss ? 'MISS' : `-${d.val}`}</div>)}
                        </div>
                        <div className="mt-2 w-20 h-2 bg-slate-800 rounded-full overflow-hidden border border-white shadow-sm"><div className="h-full bg-yellow-400 transition-all duration-300" style={{width: `${(player.hp/player.maxHp)*100}%`}}></div></div>
                        <HPDisplay current={player.hp} max={player.maxHp} />
                    </div>
                    {/* Enemies */}
                    <div className={`flex-1 flex items-end gap-1 relative h-full ${enemies.length === 1 ? 'justify-center pr-10' : 'justify-end pr-2 pl-2'}`}>
                        {enemies.map((enemy, idx) => {
                            const isDead = enemy.hp <= 0;
                            // Explicitly handle classes to prevent conflict (especially opacity)
                            // We use `flex` in active state, but keep flex structure in dead state to prevent layout shift during fade out
                            const baseClasses = "flex flex-col items-center relative transition-all duration-700 transform-gpu will-change-opacity translate-y-4";
                            const activeClasses = idx === 0 ? 'z-20 scale-100 opacity-100' : 'z-10 scale-90 opacity-90';
                            const deadClasses = 'z-0 scale-75 opacity-0 pointer-events-none grayscale'; // Force opacity-0 and remove z-index

                            return (
                            <div 
                                key={enemy.uid} 
                                className={`${baseClasses} ${isDead ? deadClasses : activeClasses}`}
                            >
                                {enemy.rank > 0 && (
                                    <div className={`absolute -top-11 left-1/2 -translate-x-1/2 text-[9px] font-black px-1.5 py-0.5 rounded-full whitespace-nowrap border mb-0.5 shadow-sm z-10 ${enemy.rank === 2 ? 'bg-red-600 text-white border-red-400' : 'bg-orange-500 text-white border-orange-400'}`}>
                                        {enemy.rank === 2 ? '首領' : '菁英'}
                                    </div>
                                )}
                                {enemy.hp > 0 && <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-black text-white drop-shadow-md bg-black/40 px-2 rounded-full whitespace-nowrap border border-white/10">{enemy.name}</div>}
                                <div className="relative">
                                        <div 
                                            className={activeEnemyUid === enemy.uid ? 'animate-attack-left' : (damages.some(d => d.targetUid === enemy.uid) ? 'animate-hit-shake' : 'floating-wrapper')} 
                                            style={activeEnemyUid === enemy.uid ? { '--attack-dist': `-${150 + idx * 100}px` } as any : {animationDelay: `${idx * 0.2}s`}}
                                        >
                                        <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${enemy.icon}.png`} className={`w-20 h-20 object-contain drop-shadow-lg ${enemy.rank === 2 ? 'scale-125 filter drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]' : enemy.rank === 1 ? 'scale-110 filter drop-shadow-[0_0_5px_rgba(249,115,22,0.5)]' : ''} ${enemy.icon === '68' ? 'scale-x-[-1]' : ''}`} alt={enemy.name} />
                                        </div>
                                        {damages.filter(d => d.targetUid === enemy.uid).map(d => <div key={d.id} className={`damage-number top-0 ${d.isCrit ? 'text-yellow-400 text-xl' : d.isMiss ? 'text-blue-400 text-sm' : 'text-orange-500'}`}>{d.isMiss ? 'MISS' : (d.isCrit ? 'CRIT!' : '') + ' -' + d.val}</div>)}
                                        <div className="absolute -top-10 -right-4 flex flex-col gap-0.5 pointer-events-none z-50">
                                        {enemy.burnTurns > 0 && <span className="text-3xl animate-pulse drop-shadow-md">🔥</span>}
                                        {enemy.paralyzedTurns > 0 && <span className="text-3xl animate-pulse drop-shadow-md">⚡</span>}
                                        {enemy.weakenedTurns > 0 && <span className="text-3xl animate-pulse drop-shadow-md">💀</span>}
                                        </div>
                                </div>
                                <div className="mt-1 w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-white shadow-sm"><div className="h-full bg-rose-600 transition-all duration-500" style={{width: `${(enemy.hp/enemy.maxHp)*100}%`}}></div></div>
                                <HPDisplay current={enemy.hp} max={enemy.maxHp} />
                            </div>
                        )})}
                    </div>
                </div>
            ) : (
                <div className={`relative flex flex-col items-center z-10 ${needsResume ? 'opacity-40' : ''}`}>
                    <div className={gameState === 'walking' && !needsResume ? 'capy-walking-wrapper' : 'floating-wrapper'}><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png" className="w-32 h-32 object-contain drop-shadow-2xl scale-x-[-1]" alt="Pikachu" /></div>
                    <div className="w-32 h-6 bg-black/40 rounded-[50%] absolute -bottom-2 blur-md"></div>
                    <div className="mt-2 w-24 h-2 bg-slate-800 rounded-full overflow-hidden border border-white shadow-sm relative"><div className="h-full bg-yellow-400 transition-all duration-500" style={{width: `${(player.hp/player.maxHp)*100}%`}}></div></div>
                    <HPDisplay current={player.hp} max={player.maxHp} />
                </div>
            )}
        </div>
    );
};
