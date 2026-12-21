import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flame, ShoppingBag, Scroll, User, Volume2, VolumeX, Save, Trash2, ChevronRight, ChevronLeft,
  Feather, BookOpen, Lock, Pause, RefreshCw, Hammer, Sparkles, Shield, Sword
} from 'lucide-react';
import {
  REALMS, ITEMS, MONSTERS, SKILLS, HEART_METHODS, MISSION_TYPES, SECTS,
  RECIPES, ARTIFACT_BLUEPRINTS, ZONES, PILL_QUALITIES, CAVE_LEVELS, PET_TYPES, FORMATIONS, FORMATION_SYNERGIES,
  TRIBULATION_REALMS, DAO_HEART, SPIRIT_ITEMS, SECT_TECHNIQUES, SECT_SHOP_ITEMS,
  PET_EVOLUTIONS, TRIBULATION_WEAPONS, ACHIEVEMENTS, GameState, INITIAL_STATE,
  Realm, Item, Skill, HeartMethod, Sect, Recipe, ArtifactBlueprint, Zone, SpiritItem, SectTechnique,
  MissionType, Relation, DEFAULT_RELATIONS, FormationSynergy
} from './types';

// Ambient Audio Sound Generator (Native browser AudioContext synth)
let audioCtx: AudioContext | null = null;
const playSound = (type: 'meditate' | 'breakthrough' | 'fail' | 'loot' | 'click' | 'battle', isMuted: boolean) => {
  if (isMuted) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'meditate') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.2);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.2);
    } else if (type === 'breakthrough') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(330, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, audioCtx.currentTime + 0.1);
      osc.frequency.exponentialRampToValueAtTime(1320, audioCtx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } else if (type === 'fail') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, audioCtx.currentTime);
      osc.frequency.linearRampToValueAtTime(65, audioCtx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    } else if (type === 'loot') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1046, audioCtx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.3);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'battle') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, audioCtx.currentTime);
      osc.frequency.linearRampToValueAtTime(120, audioCtx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.05);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    }
  } catch (e) {
    // Audio Context is not initialized or supported
  }
};

interface FormationVisualMeta {
  icon: string;
  attrName: string;
  formattedVal: string;
  borderColor: string;
  glowColor: string;
  streamText: string;
  energyType: string;
}

const FORMATION_META: Record<string, FormationVisualMeta> = {
  form_gather: {
    icon: '🌀',
    attrName: '修真增效',
    formattedVal: '+15%',
    borderColor: 'border-emerald-500/50',
    glowColor: 'rgba(16,185,129,0.25)',
    streamText: '周天纳气 · 修炼速率剧增',
    energyType: '乙木灵息'
  },
  form_defend: {
    icon: '🛡️',
    attrName: '九玄防御',
    formattedVal: '+25%',
    borderColor: 'border-cyan-500/50',
    glowColor: 'rgba(6,182,212,0.25)',
    streamText: '玄武金罡 · 抵御诸邪侵体',
    energyType: '厚土罡气'
  },
  form_attack: {
    icon: '⚔️',
    attrName: '太初攻击',
    formattedVal: '+20%',
    borderColor: 'border-rose-500/50',
    glowColor: 'rgba(244,63,94,0.25)',
    streamText: '白虎煞锋 · 剑气裂破长空',
    energyType: '庚金杀芒'
  },
  form_heal: {
    icon: '🌿',
    attrName: '每息生机',
    formattedVal: '+3%',
    borderColor: 'border-teal-500/50',
    glowColor: 'rgba(20,184,166,0.25)',
    streamText: '青龙甘露 · 气血回流如潮',
    energyType: '造化生气'
  },
  form_luck: {
    icon: '🍀',
    attrName: '天命气运',
    formattedVal: '+3',
    borderColor: 'border-amber-500/50',
    glowColor: 'rgba(245,158,11,0.25)',
    streamText: '鸿蒙紫气 · 诸事逢凶化吉',
    energyType: '玄黄福运'
  },
  form_ward: {
    icon: '👑',
    attrName: '全维属性',
    formattedVal: '+8%',
    borderColor: 'border-purple-500/50',
    glowColor: 'rgba(168,85,247,0.3)',
    streamText: '乾坤合一 · 万道诸曜共鸣',
    energyType: '太极元磁'
  },
  form_void: {
    icon: '🌌',
    attrName: '秘境机缘',
    formattedVal: '+20%',
    borderColor: 'border-indigo-500/50',
    glowColor: 'rgba(99,102,241,0.25)',
    streamText: '破妄视界 · 异宝感应敏锐',
    energyType: '宙宇虚空'
  },
  form_alchemy: {
    icon: '🔥',
    attrName: '丹道造诣',
    formattedVal: '+10%',
    borderColor: 'border-orange-500/50',
    glowColor: 'rgba(249,115,22,0.25)',
    streamText: '九转炉火 · 凝丹成功律动',
    energyType: '离火灵焰'
  },
  form_crit: {
    icon: '⚡',
    attrName: '神识暴击',
    formattedVal: '+8%',
    borderColor: 'border-yellow-500/50',
    glowColor: 'rgba(234,179,8,0.25)',
    streamText: '破妄雷芒 · 招招贯穿要害',
    energyType: '紫霄天雷'
  },
  form_dodge: {
    icon: '💨',
    attrName: '踏虚闪避',
    formattedVal: '+8%',
    borderColor: 'border-sky-500/50',
    glowColor: 'rgba(14,165,233,0.25)',
    streamText: '踏雪无痕 · 身化残影飘渺',
    energyType: '罡风蹑影'
  },
  form_spirit: {
    icon: '💧',
    attrName: '灵元恢复',
    formattedVal: '+10%',
    borderColor: 'border-blue-500/50',
    glowColor: 'rgba(59,130,246,0.25)',
    streamText: '灵海涌泉 · 元神回流充盈',
    energyType: '九幽玄水'
  },
  form_battle: {
    icon: '📜',
    attrName: '斗法历练',
    formattedVal: '+20%',
    borderColor: 'border-violet-500/50',
    glowColor: 'rgba(139,92,246,0.25)',
    streamText: '战魂苏醒 · 历练战果升华',
    energyType: '不灭斗意'
  }
};

let nextUid = 1;
const getNextUid = () => nextUid++;

export default function App() {
  const [S, setS] = useState<GameState>(() => {
    try {
      const saved = localStorage.getItem('xiuxian_save');
      return saved ? { ...INITIAL_STATE, ...JSON.parse(saved) } : INITIAL_STATE;
    } catch {
      return INITIAL_STATE;
    }
  });

  const [activeTab, setActiveTab] = useState<'cultivate' | 'sect' | 'alchemy' | 'artifacts' | 'adventure' | 'dao' | 'achievements' | 'companions'>('cultivate');
  const [sectSubTab, setSectSubTab] = useState<'overview' | 'missions' | 'techs'>('overview');
  const [artifactSubTab, setArtifactSubTab] = useState<'forge' | 'enchant'>('forge');
  const [companionSubTab, setCompanionSubTab] = useState<'relations' | 'pets'>('relations');
  const [mobilePane, setMobilePane] = useState<'play' | 'status' | 'treasure' | 'log'>('play');
  const [cultivateMobileSub, setCultivateMobileSub] = useState<'meditate' | 'affairs' | 'heartMethods'>('meditate');
  const [daoMobileSub, setDaoMobileSub] = useState<'heart' | 'spirit'>('heart');
  const [sectMissionPage, setSectMissionPage] = useState(0);
  const [sectTechPage, setSectTechPage] = useState(0);
  const [alchemyPage, setAlchemyPage] = useState(0);
  const [artifactPage, setArtifactPage] = useState(0);
  const [spiritPage, setSpiritPage] = useState(0);
  const [companionMobileIdx, setCompanionMobileIdx] = useState(0);
  const [petMobileIdx, setPetMobileIdx] = useState(0);
  const [achievePage, setAchievePage] = useState(0);
  const [logs, setLogs] = useState<{ id: number; text: string; type: string }[]>(() => [
    { id: getNextUid(), text: '=== 九幽仙纪开端录 ===', type: 'title' },
    { id: getNextUid(), text: '混沌初开，万重气海交织。你落于凡俗尘世，心怀傲骨，终踏入这苍茫修真大道。', type: 'system' },
    { id: getNextUid(), text: '点击【打坐纳灵】吸纳天地清气，寻找长生不老机缘。', type: 'system' }
  ]);

  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [invFilter, setInvFilter] = useState<'all' | 'pill' | 'equip' | 'mat' | 'manual' | 'recipe' | 'blueprint'>('all');
  const [shopFilter, setShopFilter] = useState<'all' | 'pill' | 'equip' | 'mat' | 'manual' | 'recipe' | 'blueprint'>('all');
  const [isMuted, setIsMuted] = useState(false);
  const [secludeHours, setSecludeHours] = useState<number>(2);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [floats, setFloats] = useState<{ id: number; text: string; color: string; x: number; y: number }[]>([]);
  const [animTrigger, setAnimTrigger] = useState(false);

  const logEndRef = useRef<HTMLDivElement>(null);
  const SRef = useRef(S);
  SRef.current = S;
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
  const autoMedBatchRef = useRef<{ rounds: number; cult: number; stones: number }>({ rounds: 0, cult: 0, stones: 0 });

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Save game periodically
  useEffect(() => {
    try {
      localStorage.setItem('xiuxian_save', JSON.stringify(S));
    } catch (e) {
      // Storage error
    }
  }, [S]);

  // Keyboard shortcuts: Esc closes modal, Space triggers meditation when idle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape' && activeModal) {
        e.preventDefault();
        setActiveModal(null);
      } else if (e.code === 'Space' && !activeModal) {
        e.preventDefault();
        cmdMeditate();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const addLog = (text: string, type: 'system' | 'info' | 'success' | 'danger' | 'gold' | 'combat' | 'dao' | 'achieve' | 'title' = 'system') => {
    setLogs(prev => [...prev.slice(-149), { id: getNextUid(), text, type }]);
  };

  const addFloat = (text: string, color = '#c8b8ff') => {
    const id = getNextUid();
    setFloats(prev => [...prev, { id, text, color, x: 20 + Math.random() * 60, y: 30 + Math.random() * 40 }]);
    setTimeout(() => {
      setFloats(prev => prev.filter(f => f.id !== id));
    }, 1000);
  };

  // Helper getters
  const rCurrent = REALMS[S.realm] || REALMS[0];
  const rNext = S.realm < REALMS.length - 1 ? REALMS[S.realm + 1] : null;

  const currentSect = S.sect ? SECTS.find(x => x.id === S.sect) : null;
  const caveCurrent = CAVE_LEVELS[S.caveLv] || CAVE_LEVELS[0];
  const caveNext = S.caveLv < CAVE_LEVELS.length - 1 ? CAVE_LEVELS[S.caveLv + 1] : null;
  const activePetType = S.activePet ? PET_TYPES.find(x => x.id === S.activePet) : null;

  // Compute stats & formation synergies
  const getActiveSynergies = (activeFormations: string[] = S.activeFormations): FormationSynergy[] => {
    return FORMATION_SYNERGIES.filter(syn =>
      syn.requires.every(reqId => activeFormations.includes(reqId))
    );
  };

  const getSectTechBonus = (state = S): Partial<SectTechnique> => {
    if (!state.activeSectTech) return {};
    return (SECT_TECHNIQUES.find(st => st.id === state.activeSectTech) || {}) as Partial<SectTechnique>;
  };

  const getFormationBonus = (state = S) => {
    const bonus: Record<string, number> = {};
    const sectTech = getSectTechBonus(state);
    const formMult = sectTech.effect === 'form' && sectTech.val ? 1 + sectTech.val : 1;
    state.activeFormations.forEach(fid => {
      const f = FORMATIONS.find(x => x.id === fid);
      if (f) bonus[f.effect] = (bonus[f.effect] || 0) + f.val * formMult;
    });
    getActiveSynergies(state.activeFormations).forEach(syn => {
      Object.entries(syn.effects).forEach(([effKey, effVal]) => {
        bonus[effKey] = (bonus[effKey] || 0) + effVal * formMult;
      });
    });
    return bonus;
  };

  const getPetBonus = (state = S) => {
    if (!state.activePet) return {};
    const pt = PET_TYPES.find(x => x.id === state.activePet);
    if (!pt) return {};
    const p = state.pets.find(x => x.id === state.activePet);
    const lv = p ? p.lv : 1;
    const sectTech = getSectTechBonus(state);
    const petTechMult = sectTech.effect === 'pet' && sectTech.val ? 1 + sectTech.val : 1;
    const lvMult = (1 + (lv - 1) * 0.12) * petTechMult;
    return { [pt.bonus]: pt.val * lvMult };
  };

  const getDaoHeartBonus = (state = S): Partial<typeof DAO_HEART[0]> => {
    if (!state.daoHeart) return {};
    return (DAO_HEART.find(d => d.id === state.daoHeart) || {}) as Partial<typeof DAO_HEART[0]>;
  };

  const getEnchantBonus = (state = S) => {
    const b = { atk: 0, def: 0, hp: 0 };
    const values = Object.values(state.enchantSlots) as { type: string; bonus: number }[];
    values.forEach(e => {
      if (e.type === '攻击') b.atk += e.bonus;
      else if (e.type === '防御') b.def += e.bonus;
      else if (e.type === '生命') b.hp += e.bonus;
    });
    return b;
  };

  const calcLuck = (state = S) => {
    const formBonus = getFormationBonus(state);
    let base = state.luck + (formBonus.luck || 0);
    if (state.activeCompanion === 'hanli') {
      base += 3;
    }
    return Math.floor(base);
  };

  const calcMaxHp = (state = S) => {
    const formBonus = getFormationBonus(state);
    const petBonus = getPetBonus(state);
    const ench = getEnchantBonus(state);
    const dh = getDaoHeartBonus(state);
    const r = REALMS[state.realm] || REALMS[0];
    let base = 80 + state.bone * 8 + r.hp + state.eqHp + ench.hp + (dh.hpBonus || 0);
    if (formBonus.hp) base = Math.floor(base * (1 + formBonus.hp));
    if (formBonus.all) base = Math.floor(base * (1 + formBonus.all));
    if (petBonus.all) base = Math.floor(base * (1 + petBonus.all));
    return base;
  };

  const calcMaxSp = (state = S) => {
    const r = REALMS[state.realm] || REALMS[0];
    return 30 + state.bone * 4 + r.sp;
  };

  const calcAtk = (state = S) => {
    const formBonus = getFormationBonus(state);
    const petBonus = getPetBonus(state);
    const dh = getDaoHeartBonus(state);
    const sectTech = getSectTechBonus(state);
    const r = REALMS[state.realm] || REALMS[0];
    let base = 5 + state.bone * 1.5 + r.atk + state.eqAtk + (dh.atkBonus || 0);
    if (formBonus.atkPct) base = Math.floor(base * (1 + formBonus.atkPct));
    if (formBonus.all) base = Math.floor(base * (1 + formBonus.all));
    if (petBonus.atkPct) base = Math.floor(base * (1 + petBonus.atkPct));
    if (petBonus.all) base = Math.floor(base * (1 + petBonus.all));
    if (sectTech.effect === 'atk' && sectTech.val) base = Math.floor(base * (1 + sectTech.val));
    if (state.activeCompanion === 'feiyu') base = Math.floor(base * 1.03);
    return Math.floor(base + (getEnchantBonus(state).atk || 0));
  };

  const calcDef = (state = S) => {
    const formBonus = getFormationBonus(state);
    const petBonus = getPetBonus(state);
    const dh = getDaoHeartBonus(state);
    const r = REALMS[state.realm] || REALMS[0];
    let base = 3 + state.bone * 1.0 + r.def + state.eqDef + (dh.defBonus || 0);
    if (formBonus.defPct) base = Math.floor(base * (1 + formBonus.defPct));
    if (formBonus.all) base = Math.floor(base * (1 + formBonus.all));
    if (petBonus.defPct) base = Math.floor(base * (1 + petBonus.defPct));
    if (petBonus.all) base = Math.floor(base * (1 + petBonus.all));
    if (state.activeCompanion === 'feiyu') base = Math.floor(base * 1.05);
    return Math.floor(base + (getEnchantBonus(state).def || 0));
  };

  const calcEff = (state = S) => {
    const formBonus = getFormationBonus(state);
    const dh = getDaoHeartBonus(state);
    return 1 + state.wit * 0.06 + state.eqEff + (formBonus.cultEff || 0) + (dh.cultBonus || 0);
  };

  const updateEquipmentBonuses = (equipped: GameState['equipped'], equipLv: Record<string, number>) => {
    let eqAtk = 0; let eqDef = 0; let eqHp = 0; let eqEff = 0;
    if (equipped) {
      if (equipped.weapon) {
        const d = ITEMS.find(x => x.id === equipped.weapon);
        if (d) {
          const lv = equipLv[equipped.weapon] || 0;
          eqAtk = Math.floor(d.val * (1 + lv * 0.3));
        }
      }
      if (equipped.armor) {
        const d = ITEMS.find(x => x.id === equipped.armor);
        if (d) {
          const lv = equipLv[equipped.armor] || 0;
          eqDef = Math.floor(d.val * (1 + lv * 0.3));
        }
      }
      if (equipped.accessory) {
        const d = ITEMS.find(x => x.id === equipped.accessory);
        if (d) {
          const lv = equipLv[equipped.accessory] || 0;
          eqHp = Math.floor(d.val * (1 + lv * 0.3));
        }
      }
      if (equipped.ring) {
        const d = ITEMS.find(x => x.id === equipped.ring);
        if (d) {
          const lv = equipLv[equipped.ring] || 0;
          eqEff = d.val * (1 + lv * 0.2);
        }
      }
    }
    return { eqAtk, eqDef, eqHp, eqEff };
  };

  const countItem = (id: string) => {
    const e = S.inv.find(i => i.id === id);
    return e ? e.qty : 0;
  };

  // Base utilities
  const advanceTime = (stateUpdateObj: Partial<GameState>) => {
    setS(prev => {
      let season = (prev.season + 1) % 4;
      let year = prev.year;
      if (season === 0) year++;
      
      const updated = {
        ...prev,
        ...stateUpdateObj,
        season,
        year,
        turn: prev.turn + 1,
        sectCompetitionCd: stateUpdateObj.sectCompetitionCd ?? Math.max(0, (prev.sectCompetitionCd || 0) - 1),
        masterTeachCd: stateUpdateObj.masterTeachCd ?? Math.max(0, (prev.masterTeachCd || 0) - 1),
        sectStipendCd: stateUpdateObj.sectStipendCd ?? Math.max(0, (prev.sectStipendCd || 0) - 1),
      };

      // Process automatic recipes if turned on
      if (updated.autoAlchemy && updated.recipes.length > 0) {
        const learned = RECIPES.filter(r => updated.recipes.includes(r.id));
        let made = false;
        let finalInv = [...updated.inv];
        let totalAlchemy = updated.totalAlchemy;
        let alchemyExp = updated.alchemyExp;
        let alchemyLv = updated.alchemyLv;

        learned.forEach(rcp => {
          const itemInInv = finalInv.find(i => i.id === 'herb');
          if (!itemInInv || itemInInv.qty < rcp.need) return;

          // Consume herbs
          itemInInv.qty -= rcp.need;
          if (itemInInv.qty <= 0) {
            finalInv = finalInv.filter(i => i.id !== 'herb');
          }

          // Craft calculation
          const formBonus = getFormationBonus(updated);
          const sectTech = getSectTechBonus(updated);
          const rate = 0.65 + updated.wit * 0.01 + (updated.sect === 'dan' ? 0.2 : 0) + (formBonus.alchemy || 0) + (sectTech.effect === 'alchemy' && sectTech.val ? sectTech.val : 0);

          if (Math.random() < rate) {
            const yield_ = rcp.yield + (Math.random() < updated.luck * 0.01 ? 1 : 0);
            const qualityRoll = Math.random();
            const alchBonus = Math.min(3, Math.floor((alchemyLv - 1) / 2)) * 0.05;
            const roll = qualityRoll - updated.luck * 0.005 - alchBonus;
            const bonusYield = roll < 0.15 ? 1 : 0;

            const existingResult = finalInv.find(i => i.id === rcp.result);
            if (existingResult) {
              existingResult.qty += yield_ + bonusYield;
            } else {
              finalInv.push({ id: rcp.result, qty: yield_ + bonusYield });
            }
            totalAlchemy++;
            alchemyExp += 3;
          } else {
            alchemyExp += 1;
          }
        });

        // Check level up
        const needed = alchemyLv * 50;
        if (alchemyExp >= needed && alchemyLv < 10) {
          alchemyExp -= needed;
          alchemyLv++;
          addLog(`[自动炼丹] 炼丹奇才！修炼至炼丹术等级 ${alchemyLv}！`, 'success');
        }

        updated.inv = finalInv;
        updated.totalAlchemy = totalAlchemy;
        updated.alchemyExp = alchemyExp;
        updated.alchemyLv = alchemyLv;
      }

      return updated;
    });
  };

  const addCultivation = (baseAmt: number) => {
    const efficiency = calcEff();
    const gained = Math.floor(baseAmt * efficiency * (1 + caveCurrent.cultBonus));
    addFloat(`+${gained} 修为`, '#5ab8f0');
    return gained;
  };

  // Actions
  const cmdMeditate = () => {
    playSound('meditate', isMuted);
    setAnimTrigger(!animTrigger);

    const baseRaw = Math.floor(15 + Math.random() * 20 + S.realm * 4);
    const gained = addCultivation(baseRaw);
    
    // Recovery HP/SP
    const spGain = Math.floor(3 + Math.random() * 5 + S.wit / 3);
    const newSp = Math.min(calcMaxSp(), S.sp + spGain);
    const newCult = S.cult + gained;

    // Steady spirit stone condensation during meditation
    const baseStone = Math.floor((8 + S.realm * 5 + caveCurrent.cultBonus * 25) * (0.9 + Math.random() * 0.35));

    let witGained = false;
    let newWit = S.wit;
    if (Math.random() < 0.02 + S.luck * 0.002) {
      newWit++;
      witGained = true;
    }

    addLog(`闭目吐纳灵气，修为 +${gained}，凝练灵石 +${baseStone}，灵力 +${spGain}。`, 'info');
    if (witGained) {
      addLog(`✦ 灵台忽而开阔，妙理顿悟！悟性+1！`, 'dao');
    }

    // Check random world event
    const eventRoll = Math.random();
    let hpChange = 0;
    let stoneChange = baseStone;

    if (eventRoll < 0.08 + S.luck * 0.004) {
      // Celestial encounter
      const opt = Math.random();
      if (opt < 0.25) {
        newWit++;
        addLog('✦ 偶过幽林遇白发剑仙，指出周天穴道错漏，悟性 +1！', 'dao');
      } else if (opt < 0.72) {
        const extraStone = Math.floor(120 + S.realm * 45 + Math.random() * (140 + S.realm * 30));
        stoneChange += extraStone;
        addLog(`✦ 得天降陨铁碎，于坊市出售灵材换得灵石 +${extraStone}！`, 'gold');
        addFloat(`+${extraStone} 灵石`, '#fbbf24');
      } else {
        addLog('✦ 误食山野异果，气脉通融，元气、精力全皆饱满！', 'success');
        hpChange = calcMaxHp();
      }
    }

    // Perform state upgrades
    const partialUpdate: Partial<GameState> = {
      cult: newCult,
      sp: newSp,
      wit: newWit,
      stones: S.stones + stoneChange,
      totalStones: S.totalStones + stoneChange
    };

    if (hpChange > 0) {
      partialUpdate.hp = hpChange;
    }

    advanceTime(partialUpdate);
  };

  const cmdBreakthrough = () => {
    playSound('click', isMuted);
    if (!rNext) {
      addLog('已窥天机，达羽化登仙圣界，无可突破。', 'gold');
      return;
    }
    if (S.cult < rNext.cult) {
      addLog(`灵能不足以突破天阙禁锢！需要修为 ${S.cult}/${rNext.cult}`, 'danger');
      return;
    }
    setActiveModal('breakthrough');
  };

  const confirmBreakthrough = () => {
    if (!rNext) return;
    const isAutumn = S.season === 3;
    let chance = rNext.baseChance + S.wit * 0.012 + S.btBoost;
    if (isAutumn) chance += 0.03;
    chance = Math.min(0.96, chance);

    if (Math.random() < chance) {
      playSound('breakthrough', isMuted);
      addLog(`✦✦✦ 天门雷劫退去！恭喜你顺利突破至【${rNext.name}】！ ✦✦✦`, 'success');

      if (S.realm + 1 === 6) {
        addLog('✦ 筑基大道已成！已在【打坐纳灵】下方解锁【自动打坐】开关！', 'dao');
      }

      setS(prev => ({
        ...prev,
        realm: prev.realm + 1,
        cult: 0,
        btBoost: 0,
        hp: calcMaxHp(prev),
        sp: calcMaxSp(prev)
      }));
    } else {
      playSound('fail', isMuted);
      const loss = Math.floor(S.cult * 0.5);
      addLog(`突破失败...精气紊乱入魔，修为折损 -${loss}，气血受损。`, 'danger');

      setS(prev => ({
        ...prev,
        cult: Math.max(0, prev.cult - loss),
        btBoost: 0,
        hp: Math.max(5, Math.floor(prev.hp * 0.6))
      }));
    }
    setActiveModal(null);
    advanceTime({});
  };

  const cmdGatherPrimal = () => {
    playSound('click', isMuted);
    if (S.exploreEnergy < 12) {
      addLog(`精力疲惫不足以入山采摘，请先吐纳息气。`, 'danger');
      return;
    }

    const roll = Math.random();
    let nextInv = [...S.inv];
    let stoneGain = 0;

    if (roll < 0.40) {
      const idx = nextInv.findIndex(i => i.id === 'herb');
      if (idx !== -1) nextInv[idx].qty += 1;
      else nextInv.push({ id: 'herb', qty: 1 });
      if (Math.random() < 0.45) {
        stoneGain = Math.floor(14 + S.realm * 5 + Math.random() * 16);
      }
      addLog(`清晨露重，于荒崖缝穴采得【灵草】×1${stoneGain > 0 ? `，顺手拾得碎灵石 +${stoneGain}` : ''}。`, 'gold');
      addFloat(stoneGain > 0 ? `+1 灵草 / +${stoneGain} 石` : '+1 灵草', '#10b981');
    } else if (roll < 0.65) {
      const idx = nextInv.findIndex(i => i.id === 'herb_adv');
      if (idx !== -1) nextInv[idx].qty += 1;
      else nextInv.push({ id: 'herb_adv', qty: 1 });
      if (Math.random() < 0.45) {
        stoneGain = Math.floor(18 + S.realm * 6 + Math.random() * 20);
      }
      addLog(`于枯木断层之中发现【灵芝】×1${stoneGain > 0 ? `，掘出灵石 +${stoneGain}` : ''}！`, 'gold');
      addFloat(stoneGain > 0 ? `+1 灵芝 / +${stoneGain} 石` : '+1 灵芝', '#06b6d4');
    } else {
      stoneGain = Math.floor((45 + S.realm * 18 + Math.random() * 45) * (1 + caveCurrent.gatherBonus));
      addLog(`寻到野生灵犀石脉，开采获得灵石 +${stoneGain}！`, 'success');
      addFloat(`+${stoneGain} 灵石`, '#fbbf24');
    }

    advanceTime({
      inv: nextInv,
      stones: S.stones + stoneGain,
      totalStones: S.totalStones + stoneGain,
      exploreEnergy: S.exploreEnergy - 12
    });
  };

  const cmdMineStones = () => {
    playSound('loot', isMuted);
    if (S.exploreEnergy < 15) {
      addLog(`神识体力不足 15，无法开凿天地灵矿，请先吐纳息气。`, 'danger');
      return;
    }

    const formBonus = getFormationBonus();
    const stoneGain = Math.floor(
      (75 + S.realm * 28 + Math.random() * 65) *
      (1 + caveCurrent.gatherBonus) *
      (1 + (formBonus.loot || 0) * 0.35)
    );
    let nextInv = [...S.inv];
    let oreLog = '';

    const oreRoll = Math.random();
    if (S.realm >= 5 && oreRoll < 0.12) {
      const idx = nextInv.findIndex(i => i.id === 'stone_high');
      if (idx !== -1) nextInv[idx].qty += 1;
      else nextInv.push({ id: 'stone_high', qty: 1 });
      oreLog = '，并伴生罕见【天外陨铁】×1';
    } else if (oreRoll < 0.30) {
      const idx = nextInv.findIndex(i => i.id === 'stone_up');
      if (idx !== -1) nextInv[idx].qty += 1;
      else nextInv.push({ id: 'stone_up', qty: 1 });
      oreLog = '，顺带掘出【玄铁精粹】×1';
    }

    addLog(`⛏ 催动法诀开凿灵脉，聚拢灵石 +${stoneGain}${oreLog}！`, 'gold');
    addFloat(`+${stoneGain} 灵石`, '#fbbf24');

    advanceTime({
      inv: nextInv,
      stones: S.stones + stoneGain,
      totalStones: S.totalStones + stoneGain,
      exploreEnergy: S.exploreEnergy - 15
    });
  };

  const cmdRest = () => {
    playSound('click', isMuted);
    const mhp = calcMaxHp();
    const msp = calcMaxSp();
    const sectTech = getSectTechBonus();
    const restTechBonus = sectTech.effect === 'rest' && sectTech.val ? sectTech.val : 0;
    const bonus = 0.35 + caveCurrent.restBonus + restTechBonus;
    const hpRegen = Math.floor(mhp * bonus);
    const spRegen = Math.floor(msp * bonus);

    addLog(`安神养息，回元合气。体力 +35，生命值 +${hpRegen}，灵气值 +${spRegen}。`, 'info');
    advanceTime({
      hp: Math.min(mhp, S.hp + hpRegen),
      sp: Math.min(msp, S.sp + spRegen),
      exploreEnergy: Math.min(S.maxExploreEnergy, S.exploreEnergy + 35)
    });
  };

  const cmdAdventure = () => {
    playSound('click', isMuted);
    if (S.curZone === -1) {
      addLog('行者需先在“秘境”中任择一方玄奥结界，方可动身探索。', 'system');
      return;
    }
    const zone = ZONES[S.curZone];
    if (S.exploreEnergy < 15) {
      addLog('体力衰竭，无法强行挪开虚空屏障探秘。', 'danger');
      return;
    }

    const currentFloor = S.zoneFloor + 1;
    let nextInv = [...S.inv];
    let stoneGain = 0;
    let cultGain = 0;
    let nextFloor = S.zoneFloor;

    addLog(`探行【${zone.name}】第 ${currentFloor} 层...`, 'info');

    const formBonus = getFormationBonus();
    const sectTech = getSectTechBonus();
    const critTechBonus = sectTech.effect === 'crit' && sectTech.val ? sectTech.val * 100 : 0;
    const critChance = ((formBonus.crit || 0) + critTechBonus) / 100;
    const expMult = 1 + (formBonus.battleExp || 0);
    const lootBoost = (formBonus.loot || 0) + (S.sect === 'beast' ? 0.1 : 0);

    if (currentFloor >= zone.floors) {
      // Boss Fight
      playSound('battle', isMuted);
      const boss = zone.boss;
      const myAtk = calcAtk();
      const myDef = calcDef();
      const isCrit = Math.random() < critChance;
      const effAtk = isCrit ? Math.floor(myAtk * 1.45) : myAtk;
      const rounds = Math.ceil(boss.hp / Math.max(2, effAtk - boss.def * 0.4));
      const dmg = Math.max(5, Math.floor((boss.atk * 1.5 - myDef * 0.35) * rounds * 0.5));

      if (S.hp <= dmg) {
        addLog(`不敌邪气滔天的首领【${boss.name}】！你遭受重击重伤倒地溃逃。`, 'danger');
        advanceTime({
          hp: Math.floor(calcMaxHp() * 0.1),
          zoneFloor: 0,
          curZone: -1,
          exploreEnergy: S.exploreEnergy - 15
        });
        return;
      }

      // Defeated Boss
      stoneGain = Math.floor(boss.stoneReward * (1 + lootBoost * 0.4));
      cultGain = addCultivation(Math.floor(boss.cultReward * expMult));
      const existing = nextInv.find(i => i.id === boss.loot);
      if (existing) existing.qty++;
      else nextInv.push({ id: boss.loot, qty: 1 });

      addLog(`⚔ 经过艰苦鏖战${isCrit ? '（神识暴击破防）' : ''}，成功斩杀镇域凶兽【${boss.name}】！灵石 +${stoneGain}，修为 +${cultGain}！`, 'success');
      const lootName = ITEMS.find(x => x.id === boss.loot)?.name || boss.loot;
      addLog(`✦ 拾取本源至宝：获得【${lootName}】×1！`, 'gold');

      let unlockedDone = [...S.achieved];
      if (!unlockedDone.includes(`zone_${S.curZone}`)) {
        unlockedDone.push(`zone_${S.curZone}`);
      }

      advanceTime({
        stones: S.stones + stoneGain,
        cult: S.cult + cultGain,
        inv: nextInv,
        zoneFloor: 0,
        curZone: -1,
        achieved: unlockedDone,
        battleWins: S.battleWins + 1,
        exploreEnergy: S.exploreEnergy - 15,
        zonesCleared: unlockedDone.filter(x => x.startsWith('zone_')).length
      });
      return;
    }

    // Standard floor exploration
    let roll = Math.random();
    if (S.activeCompanion === 'hanli' && roll >= 0.50 && roll < 0.60) {
      roll = 0.35; // Divert 10% of rolls into finding rare chests/items
    }
    const chestThreshold = 0.50 + Math.min(0.22, lootBoost * 0.45);
    if (roll < 0.25) {
      // Mob Encounter
      playSound('battle', isMuted);
      const possibleMonsters = MONSTERS.filter(m => m.zone === S.curZone);
      const mob = possibleMonsters[Math.floor(Math.random() * possibleMonsters.length)] || MONSTERS[0];
      const scaledHp = Math.floor(mob.hp * (1 + S.realm * 0.12));
      const scaledAtk = Math.floor(mob.atk * (1 + S.realm * 0.08));
      const myAtk = calcAtk();
      const myDef = calcDef();
      const isCrit = Math.random() < critChance;
      const effAtk = isCrit ? Math.floor(myAtk * 1.45) : myAtk;

      const rounds = Math.ceil(scaledHp / Math.max(4, effAtk - mob.def * 0.3));
      const dmg = Math.max(2, Math.floor((scaledAtk - myDef * 0.2) * rounds * 0.4));

      if (S.hp <= dmg) {
        addLog(`遭遇魔化【${mob.name}】！重伤不敌，只得咬牙化血遁走。`, 'danger');
        advanceTime({
          hp: Math.max(1, S.hp - dmg),
          zoneFloor: 0,
          curZone: -1,
          exploreEnergy: S.exploreEnergy - 15
        });
        return;
      }

      // Win Fight
      stoneGain = Math.floor((mob.stone[0] + Math.random() * (mob.stone[1] - mob.stone[0])) * (1 + lootBoost * 0.4 + S.realm * 0.08));
      cultGain = addCultivation(Math.floor(mob.cult * 1.5 * expMult));
      
      addLog(`⚔ 偶入凶煞怪林，迎击魔障【${mob.name}】${isCrit ? '（暴击斩落）' : ''}，将其一掌震毙！得灵石 +${stoneGain}，修为 +${cultGain}。`, 'combat');
      nextFloor++;
    } else if (roll < chestThreshold) {
      // Find chest
      const lootList = zone.loot;
      const itemPick = lootList[Math.floor(Math.random() * lootList.length)] || lootList[0];
      const existing = nextInv.find(x => x.id === itemPick.id);
      if (existing) existing.qty++;
      else nextInv.push({ id: itemPick.id, qty: 1 });
      stoneGain = Math.floor((20 + S.realm * 10 + Math.random() * 35) * (1 + lootBoost * 0.3));

      addLog(`✦ 福至心灵，于青藓暗盒揭开【${itemPick.name}】×1，附带散落灵石 +${stoneGain}。`, 'gold');
      addFloat(itemPick.name, '#fbbf24');
      nextFloor++;
    } else {
      // Pure essence
      stoneGain = Math.floor((zone.stoneRange[0] + Math.random() * (zone.stoneRange[1] - zone.stoneRange[0])) * (1 + S.realm * 0.06));
      cultGain = addCultivation(Math.floor(zone.cultRange[0] + Math.random() * (zone.cultRange[1] - zone.cultRange[0])));

      addLog(`踏越层层迷雾怪藤，纳气归真，拾取天地灵晶。灵石 +${stoneGain}，修为 +${cultGain}。`, 'info');
      nextFloor++;
    }

    advanceTime({
      stones: S.stones + stoneGain,
      totalStones: S.totalStones + stoneGain,
      cult: S.cult + cultGain,
      inv: nextInv,
      zoneFloor: nextFloor,
      exploreEnergy: S.exploreEnergy - 15
    });
  };

  // Sect functions
  const joinSect = (id: string) => {
    playSound('click', isMuted);
    const sect = SECTS.find(x => x.id === id);
    if (!sect) return;
    if (S.realm < sect.needRealm) {
      addLog(`境界资历过于微末！加入【${sect.name}】需要达到 ${REALMS[sect.needRealm].name}`, 'danger');
      return;
    }
    setS(prev => ({
      ...prev,
      sect: id,
      sectContribute: 0,
      sectRank: 0,
      sectMissions: 0,
      sectStipendCd: 0,
      masterTeachCd: 0,
      sectCompetitionCd: 0,
      learnedSectTechs: [],
      activeSectTech: null
    }));
    addLog(`拜入【${sect.name}】仙门！得入门法帖，成门内白衣弟子。`, 'success');
  };

  const doSectMission = (chosenMission?: MissionType) => {
    playSound('click', isMuted);
    if (!S.sect) return;
    const mission = chosenMission || MISSION_TYPES[Math.floor(Math.random() * MISSION_TYPES.length)];
    const hpCost = Math.floor(mission.hpRisk * 0.5);
    const energyCost = mission.energyCost || 6;

    if (S.exploreEnergy < energyCost) {
      addLog(`神识体力不足 ${energyCost}，请先吐纳息气。`, 'danger');
      return;
    }
    if (S.hp <= hpCost) {
      addLog('周身神魂气血枯竭，状态太低，无法承担危险的宗门任务。', 'danger');
      return;
    }

    const contribReward = Math.floor(mission.baseReward + S.realm * 4 + S.sectRank * 8);
    const stoneReward = Math.floor((mission.stoneReward + S.realm * 22 + S.sectRank * 35) * (0.95 + Math.random() * 0.35));
    const cultReward = Math.floor(mission.cultReward * (1.2 + S.realm * 0.15));

    addLog(`接引殿领命【${mission.name}】，${mission.desc}...`, 'info');
    addFloat(`+${stoneReward} 灵石 / +${contribReward} 贡献`, '#fbbf24');
    advanceTime({
      sectContribute: S.sectContribute + contribReward,
      stones: S.stones + stoneReward,
      totalStones: S.totalStones + stoneReward,
      cult: S.cult + cultReward,
      sectMissions: S.sectMissions + 1,
      exploreEnergy: S.exploreEnergy - energyCost,
      hp: Math.max(5, S.hp - hpCost)
    });
    addLog(`✦ 任务圆满！获灵石 +${stoneReward}，贡献 +${contribReward}，修为 +${cultReward}。`, 'success');
  };

  const claimSectStipend = () => {
    playSound('loot', isMuted);
    if (!S.sect) return;
    const cd = S.sectStipendCd || 0;
    if (cd > 0) {
      addLog(`本季宗门俸禄已支取，需再过 ${cd} 回合方可领取。`, 'system');
      return;
    }
    const baseStones = [160, 400, 950, 2200][S.sectRank] || 160;
    const baseContrib = [30, 70, 150, 320][S.sectRank] || 30;
    const stoneGain = baseStones + S.realm * 25;

    addFloat(`+${stoneGain} 宗门俸禄`, '#fbbf24');
    addLog(`✦ 领取宗门季度俸禄：灵石 +${stoneGain}，宗门贡献 +${baseContrib}！`, 'gold');
    setS(prev => ({
      ...prev,
      stones: prev.stones + stoneGain,
      totalStones: prev.totalStones + stoneGain,
      sectContribute: prev.sectContribute + baseContrib,
      sectStipendCd: 4
    }));
  };

  const doMasterTeach = () => {
    playSound('meditate', isMuted);
    if (!S.sect) return;
    if ((S.masterTeachCd || 0) > 0) {
      addLog(`师尊正在闭关参悟大道，需再过 ${S.masterTeachCd} 回合方能求教。`, 'system');
      return;
    }
    if (S.exploreEnergy < 10) {
      addLog('神识疲惫（需 10 体力），难承长老神念灌顶。', 'danger');
      return;
    }

    const cultGain = addCultivation(70 + S.realm * 35 + S.sectRank * 50);
    let witBonus = 0;
    let btAdd = 0;
    let extraDesc = '';
    const roll = Math.random();
    if (roll < 0.25) {
      witBonus = 1;
      extraDesc = '，灵台豁然贯通，悟性 +1';
    } else if (roll < 0.6) {
      btAdd = 0.03;
      extraDesc = '，破境感悟提升 +3%';
    }

    addLog(`✦ 宗门长老亲自指点修行要诀！修为 +${cultGain}${extraDesc}。`, 'dao');
    advanceTime({
      cult: S.cult + cultGain,
      wit: S.wit + witBonus,
      btBoost: S.btBoost + btAdd,
      exploreEnergy: S.exploreEnergy - 10,
      masterTeachCd: 3
    });
  };

  const doSectTournament = () => {
    playSound('battle', isMuted);
    if (!S.sect) return;
    if ((S.sectCompetitionCd || 0) > 0) {
      addLog(`宗门大比擂台仍在休整，需再过 ${S.sectCompetitionCd} 回合方可再战。`, 'system');
      return;
    }
    if (S.exploreEnergy < 20) {
      addLog('神识体力不足 20，难以登台比试。', 'danger');
      return;
    }

    const rankFactor = 1 + S.sectRank * 0.45;
    const playerPower = calcAtk() * 1.4 + calcDef() * 1.0 + calcMaxHp() * 0.08 + S.wit * 2;
    const rivalPower = (REALMS[S.realm].atk * 1.3 + REALMS[S.realm].def * 0.9 + REALMS[S.realm].hp * 0.06 + 35) * rankFactor * (0.85 + Math.random() * 0.25);
    const won = playerPower >= rivalPower;

    if (won) {
      const stoneGain = Math.floor(240 + S.realm * 45 + S.sectRank * 140);
      const contribGain = Math.floor(95 + S.sectRank * 45 + S.realm * 5);
      const dropId = S.sectRank >= 2 ? 'pill_enlight' : S.sectRank >= 1 ? 'pill_adv' : 'stone_up';
      const dropDef = ITEMS.find(x => x.id === dropId);
      const nextInv = [...S.inv];
      const existing = nextInv.find(x => x.id === dropId);
      if (existing) existing.qty += 1;
      else nextInv.push({ id: dropId, qty: 1 });

      addFloat(`大比胜出 +${stoneGain} 灵石`, '#fbbf24');
      addLog(`⚔ 宗门大比力压群雄！获赏灵石 +${stoneGain}，宗门贡献 +${contribGain}，并赐【${dropDef?.name || dropId}】×1！`, 'gold');
      advanceTime({
        stones: S.stones + stoneGain,
        totalStones: S.totalStones + stoneGain,
        sectContribute: S.sectContribute + contribGain,
        tournamentWins: S.tournamentWins + 1,
        inv: nextInv,
        exploreEnergy: S.exploreEnergy - 20,
        sectCompetitionCd: 5
      });
    } else {
      const contribGain = 25 + S.sectRank * 10;
      const stoneGain = 45 + S.realm * 10;
      addLog(`⚔ 宗门大比切磋惜败，虽未夺魁，仍得灵石 +${stoneGain}，贡献 +${contribGain}。`, 'info');
      advanceTime({
        stones: S.stones + stoneGain,
        totalStones: S.totalStones + stoneGain,
        sectContribute: S.sectContribute + contribGain,
        hp: Math.max(10, Math.floor(S.hp * 0.85)),
        exploreEnergy: S.exploreEnergy - 20,
        sectCompetitionCd: 5
      });
    }
  };

  const donateSectStones = (amount: number) => {
    playSound('click', isMuted);
    if (!S.sect) return;
    if (S.stones < amount) {
      addLog(`囊中灵石不足 ${amount}，无法捐献宗门宝库。`, 'danger');
      return;
    }
    const contribGain = Math.floor(amount * 0.45);
    addLog(`✦ 向宗门宝库捐献 ${amount} 灵石，换取宗门贡献 +${contribGain}！`, 'success');
    addFloat(`+${contribGain} 贡献`, '#c4b0ff');
    setS(prev => ({
      ...prev,
      stones: prev.stones - amount,
      sectContribute: prev.sectContribute + contribGain,
      sectDonateTotal: (prev.sectDonateTotal || 0) + amount
    }));
  };

  const promoteSect = () => {
    playSound('click', isMuted);
    if (!S.sect) return;
    const rankCosts = [400, 1500, 4500];
    const rankNames = ['白衣弟子', '宗门内门执事', '门派至尊长老', '隐世宗主'];
    if (S.sectRank >= 3) {
      addLog('已位极仙道顶端，无需再晋升。', 'gold');
      return;
    }
    const cost = rankCosts[S.sectRank];
    if (S.sectContribute < cost) {
      addLog(`门派功勋簿不足！晋升需要贡献达 ${cost}`, 'danger');
      return;
    }

    setS(prev => ({
      ...prev,
      sectContribute: prev.sectContribute - cost,
      sectRank: prev.sectRank + 1
    }));
    addLog(`晋封天旨落下！你顺利拔擢为【${rankNames[S.sectRank + 1]}】！`, 'success');
  };

  const leaveSect = () => {
    playSound('click', isMuted);
    setS(prev => ({
      ...prev,
      sect: null,
      sectContribute: 0,
      sectRank: 0,
      sectMissions: 0,
      sectStipendCd: 0,
      masterTeachCd: 0,
      sectCompetitionCd: 0,
      learnedSectTechs: [],
      activeSectTech: null
    }));
    addLog('斩断因果，决然卸下腰牌脱离宗门，遁为山野闲云散修。', 'system');
  };

  // Crafting / Garden
  const toggleAlchemyAuto = () => {
    playSound('click', isMuted);
    setS(prev => ({ ...prev, autoAlchemy: !prev.autoAlchemy }));
  };

  const trainSectTech = (tech: SectTechnique) => {
    playSound('click', isMuted);
    const learned = S.learnedSectTechs || (S.activeSectTech ? [S.activeSectTech] : []);
    if (learned.includes(tech.id)) {
      setS(prev => ({ ...prev, activeSectTech: tech.id }));
      addLog(`✦ 已将运转中的宗门秘术切换为【${tech.name}】。`, 'info');
      return;
    }
    if (S.sectContribute < tech.cost) {
      addLog(`功德奉献不足，无法祈请仙师传授不传之秘。`, 'danger');
      return;
    }
    setS(prev => ({
      ...prev,
      sectContribute: prev.sectContribute - tech.cost,
      learnedSectTechs: [...learned, tech.id],
      activeSectTech: tech.id
    }));
    addLog(`✦ 成功掌握玄宗秘术【${tech.name}】！可随时在宗门内自由切换运转。`, 'success');
  };

  // Inventory logic
  const useInventoryItem = (itemId: string) => {
    playSound('click', isMuted);
    const item = ITEMS.find(x => x.id === itemId);
    if (!item) return;

    let nextInv = [...S.inv];
    const targetIdx = nextInv.findIndex(i => i.id === itemId);
    if (targetIdx === -1) return;

    const useSuccessful = () => {
      nextInv[targetIdx].qty--;
      if (nextInv[targetIdx].qty <= 0) {
        nextInv = nextInv.filter(i => i.id !== itemId);
      }
      return nextInv;
    };

    if (item.effect === 'cult') {
      const added = addCultivation(item.val);
      addLog(`服吞【${item.name}】，浑厚药力冲入百骸，修为增进 +${added}。`, 'success');
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, cult: prev.cult + added }));
    } else if (item.effect === 'heal') {
      const healVal = Math.floor(item.val * (S.activeCompanion === 'yaoyi' ? 1.15 : 1.0));
      const added = Math.min(calcMaxHp() - S.hp, healVal);
      addLog(`吞服【${item.name}】${S.activeCompanion === 'yaoyi' ? '（道侣药性加成）' : ''}，元神气血回复 +${added}。`, 'success');
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, hp: prev.hp + added }));
    } else if (item.effect === 'spHeal' || item.effect === 'spBoost') {
      const healVal = Math.floor(item.val * (S.activeCompanion === 'yaoyi' ? 1.15 : 1.0));
      const added = Math.min(calcMaxSp() - S.sp, healVal);
      addLog(`服【${item.name}】凝神入定${S.activeCompanion === 'yaoyi' ? '（道侣药性加成）' : ''}，灵力回复 +${added}。`, 'info');
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, sp: prev.sp + added }));
    } else if (item.effect === 'fullHeal') {
      const mhp = calcMaxHp();
      const msp = calcMaxSp();
      addLog(`服下极品【${item.name}】，气血、灵力与体力尽数恢复充盈！`, 'success');
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, hp: mhp, sp: msp, exploreEnergy: prev.maxExploreEnergy }));
    } else if (item.effect === 'energy') {
      const added = Math.min(S.maxExploreEnergy - S.exploreEnergy, item.val);
      addLog(`服下【${item.name}】，神识焕然一新，体力回复 +${added}。`, 'info');
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, exploreEnergy: prev.exploreEnergy + added }));
    } else if (item.effect === 'dao') {
      addLog(`吞服【${item.name}】，灵台道韵流转，悟道感悟 +${item.val}！`, 'dao');
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, daoComprehend: prev.daoComprehend + item.val }));
    } else if (item.effect === 'trib') {
      const boost = item.val / 100;
      addLog(`服下【${item.name}】护住元神，下次破境/渡劫成功率 +${item.val}%！`, 'gold');
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, btBoost: prev.btBoost + boost }));
    } else if (item.effect === 'luck') {
      addLog(`炼化【${item.name}】，天命气运永久 +${item.val}！`, 'gold');
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, luck: prev.luck + item.val }));
    } else if (item.effect === 'recipe' && item.recipeId) {
      if (S.recipes.includes(item.recipeId)) {
        addLog('此丹方早已参悟透彻，可直接出售换取灵石。', 'system');
        return;
      }
      const rcp = RECIPES.find(r => r.id === item.recipeId);
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, recipes: [...prev.recipes, item.recipeId!] }));
      addLog(`✦ 研习【${item.name}】成功！已解锁丹方【${rcp?.name || item.recipeId}】！`, 'gold');
    } else if (item.effect === 'blueprint' && item.blueprintId) {
      if ((S.blueprints || []).includes(item.blueprintId)) {
        addLog('此炼器图谱早已铭记于心，可直接出售换取灵石。', 'system');
        return;
      }
      const bp = ARTIFACT_BLUEPRINTS.find(b => b.id === item.blueprintId);
      const updatedInv = useSuccessful();
      setS(prev => ({
        ...prev,
        inv: updatedInv,
        blueprints: [...(prev.blueprints || []), item.blueprintId!]
      }));
      addLog(`✦ 研习【${item.name}】成功！已解锁炼器图谱【${bp?.name || item.blueprintId}】！`, 'gold');
    } else if (['atk', 'def', 'hp', 'eff'].includes(item.effect)) {
      let slot: 'weapon' | 'armor' | 'ring' | 'accessory' = 'weapon';
      if (item.effect === 'atk') slot = 'weapon';
      else if (item.effect === 'def') slot = 'armor';
      else if (item.effect === 'eff') slot = 'ring';
      else if (item.effect === 'hp') slot = 'accessory';

      const currentEquippedId = S.equipped ? S.equipped[slot] : null;
      const slotName = slot === 'weapon' ? '武器' : slot === 'armor' ? '防具' : slot === 'ring' ? '神戒' : '法宝';
      addLog(`✦ 将【${item.name}】装备至【${slotName}】部位。`, 'success');
      
      let updatedInv = useSuccessful();
      if (currentEquippedId) {
        const ex = updatedInv.find(i => i.id === currentEquippedId);
        if (ex) ex.qty++;
        else updatedInv.push({ id: currentEquippedId, qty: 1 });
      }

      const nextEquipped = {
        ...(S.equipped || { weapon: null, armor: null, ring: null, accessory: null }),
        [slot]: item.id
      };

      const bonuses = updateEquipmentBonuses(nextEquipped, S.equipLv);
      setS(prev => ({
        ...prev,
        inv: updatedInv,
        equipped: nextEquipped,
        ...bonuses
      }));
    } else if (item.effect === 'btBoost') {
      addLog(`吞下【${item.name}】温养心脉，破关概率提升 +${Math.floor(item.val * 100)}%！`, 'success');
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, btBoost: prev.btBoost + item.val }));
    } else if (item.effect === 'bone') {
      addLog(`吸收【${item.name}】法则入体，根骨洗筋伐髓永久提升 +${item.val}！`, 'success');
      const updatedInv = useSuccessful();
      setS(prev => ({ ...prev, inv: updatedInv, bone: prev.bone + item.val }));
    } else if (item.effect === 'hm') {
      const hm = HEART_METHODS.find(h => h.id === item.id);
      if (!hm) return;
      if (S.heartMethods.some(x => x.id === hm.id)) {
        addLog('此心印已刻划精纯，无需重复修练。', 'system');
        return;
      }
      if (S.heartMethods.length >= 3) {
        addLog('三焦星海已经塞满！请在“修炼”中卸下一门心印。', 'danger');
        return;
      }
      const updatedInv = useSuccessful();
      setS(prev => ({
        ...prev,
        inv: updatedInv,
        heartMethods: [...prev.heartMethods, hm]
      }));
      addLog(`✦ 命枢刻上新道印【${hm.name}】！心法大进。`, 'success');
    } else if (item.effect === 'petFood') {
      addLog('可喂给忠诚而玄奥的战宠。请至【仙友 → 御兽灵宠】栏对指定灵宠使用。', 'system');
    } else {
      addLog('此物属于炼器与阵法之阵材，可用于筑阵或出售换取灵石。', 'system');
    }
  };

  const sellInventoryItem = (itemId: string, sellAll = false) => {
    playSound('loot', isMuted);
    const item = ITEMS.find(x => x.id === itemId);
    if (!item) return;
    const target = S.inv.find(i => i.id === itemId);
    if (!target || target.qty <= 0) return;

    const count = sellAll ? target.qty : 1;
    const rate = S.activeCompanion === 'ziling' ? 0.75 : 0.6;
    const unitPrice = Math.max(5, Math.floor(item.price * rate));
    const earned = unitPrice * count;

    const nextInv = sellAll
      ? S.inv.filter(i => i.id !== itemId)
      : S.inv.map(i => (i.id === itemId ? { ...i, qty: i.qty - 1 } : i)).filter(i => i.qty > 0);

    addLog(`出售【${item.name}】×${count}，获得灵石 +${earned}${S.activeCompanion === 'ziling' ? '（紫灵坊市高价收购）' : ''}。`, 'gold');
    addFloat(`+${earned} 灵石`, '#fbbf24');
    setS(prev => ({
      ...prev,
      inv: nextInv,
      stones: prev.stones + earned,
      totalStones: prev.totalStones + earned
    }));
  };

  const unequipItem = (slot: 'weapon' | 'armor' | 'ring' | 'accessory') => {
    playSound('click', isMuted);
    const equippedId = S.equipped ? S.equipped[slot] : null;
    if (!equippedId) return;

    const item = ITEMS.find(x => x.id === equippedId);
    if (!item) return;

    addLog(`✦ 将【${item.name}】卸下，收回太虚储物袋。`, 'info');

    const updatedInv = [...S.inv];
    const ex = updatedInv.find(i => i.id === equippedId);
    if (ex) {
      ex.qty++;
    } else {
      updatedInv.push({ id: equippedId, qty: 1 });
    }

    const nextEquipped = {
      ...(S.equipped || { weapon: null, armor: null, ring: null, accessory: null }),
      [slot]: null
    };

    const bonuses = updateEquipmentBonuses(nextEquipped, S.equipLv);

    setS(prev => ({
      ...prev,
      inv: updatedInv,
      equipped: nextEquipped,
      ...bonuses
    }));
  };

  const buyMarketItem = (item: Item) => {
    playSound('click', isMuted);
    const finalPrice = Math.floor(item.price * (S.activeCompanion === 'ziling' ? 0.9 : 1.0));
    if (S.stones < finalPrice) {
      addLog('仙盟交易所灵石不足！无法交接法货。', 'danger');
      return;
    }
    const nextInv = [...S.inv];
    const existing = nextInv.find(i => i.id === item.id);
    if (existing) {
      existing.qty++;
    } else {
      nextInv.push({ id: item.id, qty: 1 });
    }
    
    addLog(`交易成功！耗费 ${finalPrice} 灵石购买得到【${item.name}】${S.activeCompanion === 'ziling' ? '（获得道侣万宝奇缘打折折扣）' : ''}。`, 'gold');
    setS(prev => ({
      ...prev,
      stones: prev.stones - finalPrice,
      inv: nextInv
    }));
  };

  const chatWithCompanion = (compId: string) => {
    playSound('click', isMuted);
    if (S.exploreEnergy < 5) {
      addLog('神识识海黯淡，心神疲敝，无法静心参商攀谈。', 'danger');
      return;
    }
    
    const currentRelations = S.relations || DEFAULT_RELATIONS;
    const compIdx = currentRelations.findIndex(r => r.id === compId);
    if (compIdx === -1) return;
    const comp = currentRelations[compIdx];

    let dialog = '';
    if (compId === 'feiyu') {
      if (comp.favor < 30) {
        dialog = '“厉某平生快意恩仇，只要你真心待我，刀山火海，某亦去得！”';
      } else if (comp.favor < 60) {
        dialog = '“老友近来修为精进不少，分形剑道又有进益，何时与某再切磋一番？”';
      } else if (comp.favor < 90) {
        dialog = '“你我经历无数凡尘生死，这份情谊厉某铭记于心，道途曼妙，有你足矣。”';
      } else {
        dialog = '“刀光血影，有你并肩，我厉飞雨此生无憾。这一剑，为守护你而舞！”';
      }
    } else if (compId === 'yaoyi') {
      if (comp.favor < 30) {
        dialog = '“道友请自重，妙音门清修冷僻，不喜无端叨扰。不过……你的眼神倒也至诚。”';
      } else if (comp.favor < 60) {
        dialog = '“今日得闲，瑶怡为你沏了一壶雪参青茗。看你神容疲劳，且静坐入定吧。”';
      } else if (comp.favor < 90) {
        dialog = '“自打随道友修行以来，见识了诸多造化。只要不弃，瑶怡愿常伴尊侧，素手调息。”';
      } else {
        dialog = '“太乙仙道孤寂漫长，但只要握着道友的手，纵是九幽火海，亦如履春风。”';
      }
    } else if (compId === 'hanli') {
      if (comp.favor < 30) {
        dialog = '“在下韩立。修行界叵测万千，道友万事当求个‘稳’字，莫要行险，以免提前入轮回。”';
      } else if (comp.favor < 60) {
        dialog = '“（小心擦拭一尊小绿瓶）哦，是道友啊。此乃随手调配的聚灵丸，你先拿去护身。”';
      } else if (comp.favor < 90) {
        dialog = '“既然你我多次出生入死，在下便也直言：只要你低调隐忍，这飞升之境，未必不能通达。”';
      } else {
        dialog = '“仙路浩荡，唯君懂我袖里乾坤。有在下为君护阵，你我定可安行无阻，飞升长生！”';
      }
    } else if (compId === 'ziling') {
      if (comp.favor < 30) {
        dialog = '“坊市千般法宝，终是不抵道友万般心意。今日相商，可有看上万宝楼哪件珍宝？”';
      } else if (comp.favor < 60) {
        dialog = '“紫灵自幼在尘缘辗转，看遍虚情假意。但在道友身旁，却难得能感到一丝安宁。”';
      } else if (comp.favor < 90) {
        dialog = '“执掌寰宇商会，算尽千般，却算不掉道友你在紫灵心底留下的道心残印。”';
      } else {
        dialog = '“仙途路远、劫难重重，紫灵愿舍去商会万商，只做你的贴身仙侍，伴你踏碎凌霄。”';
      }
    }

    const favorGain = Math.floor(Math.random() * 3) + 3;
    const newFavor = Math.min(120, comp.favor + favorGain);
    
    const getLevelName = (f: number) => {
      if (f < 30) return '泛泛之交';
      if (f < 60) return '志同道合';
      if (f < 90) return '生死之交';
      return '神仙伴侣';
    };

    const oldLevelStr = getLevelName(comp.favor);
    const newLevelStr = getLevelName(newFavor);

    const nextRelations = [...currentRelations];
    nextRelations[compIdx] = {
      ...comp,
      favor: newFavor,
      type: newLevelStr
    };

    addLog(`💬 攀谈交流：携手【${comp.name}】于清幽古树下论道。`, 'info');
    addLog(`${comp.name}：${dialog}`, 'gold');
    addLog(`✦ 默契提升：与【${comp.name}】的情义点增加了 ${favorGain}点（当前:${newFavor} / 120）。`, 'success');

    let nextInv = [...S.inv];
    if (newLevelStr !== oldLevelStr) {
      addLog(`✨ 关系突破！由于你与【${comp.name}】的情谊升格至【${newLevelStr}】，对方深感至诚，赠予你一份深厚仙缘！`, 'gold');
      if (compId === 'feiyu') {
        const stoneBonus = 120;
        addLog(`厉飞雨爽朗狂笑，赠予你淬道灵石 ×${stoneBonus}！`, 'success');
        setS(prev => ({ ...prev, stones: prev.stones + stoneBonus, exploreEnergy: Math.max(0, prev.exploreEnergy - 5), relations: nextRelations }));
      } else if (compId === 'yaoyi') {
        const herbCount = 8;
        const index = nextInv.findIndex(i => i.id === 'herb');
        if (index !== -1) nextInv[index].qty += herbCount;
        else nextInv.push({ id: 'herb', qty: herbCount });
        addLog(`白瑶怡浅浅一笑，奉上自采的极品灵草 ×${herbCount}株。`, 'success');
        setS(prev => ({ ...prev, inv: nextInv, exploreEnergy: Math.max(0, prev.exploreEnergy - 5), relations: nextRelations }));
      } else if (compId === 'hanli') {
        const pillCount = 4;
        const index = nextInv.findIndex(i => i.id === 'pill_basic');
        if (index !== -1) nextInv[index].qty += pillCount;
        else nextInv.push({ id: 'pill_basic', qty: pillCount });
        addLog(`韩立摸了摸下巴，塞给你数颗秘制保命的地元神丹 ×${pillCount}！`, 'success');
        setS(prev => ({ ...prev, inv: nextInv, exploreEnergy: Math.max(0, prev.exploreEnergy - 5), relations: nextRelations }));
      } else if (compId === 'ziling') {
        const stoneBonus = 200;
        addLog(`紫灵仙子凤目流转，巧立名目从坊市运来灵石 ×${stoneBonus}相赠！`, 'success');
        setS(prev => ({ ...prev, stones: prev.stones + stoneBonus, exploreEnergy: Math.max(0, prev.exploreEnergy - 5), relations: nextRelations }));
      }
    } else {
      setS(prev => ({ ...prev, exploreEnergy: Math.max(0, prev.exploreEnergy - 5), relations: nextRelations }));
    }
  };

  const giftToCompanion = (compId: string, itemId: string) => {
    playSound('loot', isMuted);
    const itemInInv = S.inv.find(i => i.id === itemId);
    if (!itemInInv || itemInInv.qty <= 0) {
      addLog('乾坤储物袋中无此奇物，无法赠送。', 'danger');
      return;
    }

    const currentRelations = S.relations || DEFAULT_RELATIONS;
    const compIdx = currentRelations.findIndex(r => r.id === compId);
    if (compIdx === -1) return;
    const comp = currentRelations[compIdx];

    const d = ITEMS.find(x => x.id === itemId);
    if (!d) return;

    let isLiked = false;
    if (compId === 'feiyu') {
      isLiked = d.effect === 'atk' || d.effect === 'heal' || d.id === 'herb';
    } else if (compId === 'yaoyi') {
      isLiked = d.id.includes('pill') || d.id === 'herb';
    } else if (compId === 'hanli') {
      isLiked = d.id.includes('rcp') || d.id.includes('pill') || d.id === 'herb';
    } else if (compId === 'ziling') {
      isLiked = d.effect === 'def' || d.id === 'ring' || d.price > 100;
    }

    let nextInv = S.inv.map(i => i.id === itemId ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0);

    const favorGain = isLiked ? 15 : 6;
    const newFavor = Math.min(120, comp.favor + favorGain);

    const getLevelName = (f: number) => {
      if (f < 30) return '泛泛之交';
      if (f < 60) return '志同道合';
      if (f < 90) return '生死之交';
      return '神仙伴侣';
    };

    const oldLevelStr = getLevelName(comp.favor);
    const newLevelStr = getLevelName(newFavor);

    const nextRelations = [...currentRelations];
    nextRelations[compIdx] = {
      ...comp,
      favor: newFavor,
      type: newLevelStr
    };

    addLog(`🎁 赠送遗珍：你从包里挑出【${d.name}】并双手赠送给【${comp.name}】。`, 'gold');
    if (isLiked) {
      addLog(`${comp.name}惊喜叹道：“此物正合在下修炼之用！道友有心了！”`, 'success');
    } else {
      addLog(`${comp.name}微微点头：“如此，便谢过道友一分心意。”`, 'info');
    }
    addLog(`✦ 仙缘亲和：与【${comp.name}】的情谊值增加了 ${favorGain}点（当前:${newFavor} / 120）。`, 'success');

    if (newLevelStr !== oldLevelStr) {
      addLog(`✨ 关系突破！你与【${comp.name}】成功升格至【${newLevelStr}】，获得缘契赠礼！`, 'gold');
      if (compId === 'feiyu') {
        const stoneBonus = 120;
        addLog(`厉飞雨爽朗狂笑，赠予你淬道灵石 ×${stoneBonus}！`, 'success');
        setS(prev => ({ ...prev, inv: nextInv, stones: prev.stones + stoneBonus, relations: nextRelations }));
      } else if (compId === 'yaoyi') {
        const herbCount = 8;
        const index = nextInv.findIndex(i => i.id === 'herb');
        if (index !== -1) nextInv[index].qty += herbCount;
        else nextInv.push({ id: 'herb', qty: herbCount });
        addLog(`白瑶怡奉上调理灵草 ×${herbCount}株。`, 'success');
        setS(prev => ({ ...prev, inv: nextInv, relations: nextRelations }));
      } else if (compId === 'hanli') {
        const pillCount = 4;
        const index = nextInv.findIndex(i => i.id === 'pill_basic');
        if (index !== -1) nextInv[index].qty += pillCount;
        else nextInv.push({ id: 'pill_basic', qty: pillCount });
        addLog(`韩立摸了摸小绿瓶，赠你地元神丹 ×${pillCount}！`, 'success');
        setS(prev => ({ ...prev, inv: nextInv, relations: nextRelations }));
      } else if (compId === 'ziling') {
        const stoneBonus = 200;
        addLog(`紫灵仙子奉送坊铺所得灵石 ×${stoneBonus}！`, 'success');
        setS(prev => ({ ...prev, inv: nextInv, stones: prev.stones + stoneBonus, relations: nextRelations }));
      }
    } else {
      setS(prev => ({ ...prev, inv: nextInv, relations: nextRelations }));
    }
  };

  const toggleCompanion = (compId: string) => {
    playSound('click', isMuted);
    const relations = S.relations || DEFAULT_RELATIONS;
    const comp = relations.find(r => r.id === compId);
    if (!comp) return;

    if (S.activeCompanion === compId) {
      addLog(`✦ 已解散携行：仙友【${comp.name}】返回灵秀峰，不再伴随。`, 'info');
      setS(prev => ({ ...prev, activeCompanion: null }));
    } else {
      addLog(`✦ 仙行同步：仙缘达成，现在契定【${comp.name}】随同出凡！`, 'success');
      addLog(`${comp.name}传音：“誓同进退，护佑道友执掌诸天！”`, 'gold');
      setS(prev => ({ ...prev, activeCompanion: compId }));
    }
  };

  // Cave Dwelling Upgrades & Seclusion (闭关潜修)
  const SECLUSION_TICK_MS = 30000;

  const formatCountdown = (ms: number) => {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const getSeclusionRates = (state = S) => {
    const cave = CAVE_LEVELS[state.caveLv] || CAVE_LEVELS[0];
    const eff = calcEff(state);
    const caveCultMult = 1 + cave.cultBonus;
    const caveGatherMult = 1 + cave.gatherBonus;
    const luckMult = 1 + calcLuck(state) * 0.005;
    const cultPerTick = Math.max(12, Math.floor((16 + state.realm * 5) * 1.15 * eff * caveCultMult));
    const stonesPerTick = Math.max(4, Math.floor((6 + state.realm * 4 + cave.cultBonus * 20) * caveGatherMult * luckMult));
    const herbsPerHour = Math.floor(60 * caveGatherMult);
    return {
      cultPerTick,
      stonesPerTick,
      cultPerHour: cultPerTick * 120,
      stonesPerHour: stonesPerTick * 120,
      herbsPerHour,
      eff,
      caveCultMult,
      caveGatherMult,
    };
  };

  useEffect(() => {
    if (!S.seclusion?.active) return;

    const processSeclusionTick = () => {
      const now = Date.now();
      setNowMs(now);
      const cur = SRef.current;
      const sec = cur.seclusion;
      if (!sec || !sec.active) return;

      const effectiveNow = Math.min(now, sec.endTime);
      const targetTicks = Math.min(sec.totalTicks, Math.floor(Math.max(0, effectiveNow - sec.startTime) / SECLUSION_TICK_MS));
      const deltaTicks = targetTicks - sec.completedTicks;
      const isFinished = now >= sec.endTime && targetTicks >= sec.totalTicks;

      if (deltaTicks <= 0 && !isFinished) return;

      const rates = getSeclusionRates(cur);
      const cultGain = Math.max(0, deltaTicks * rates.cultPerTick);
      const stoneGain = Math.max(0, deltaTicks * rates.stonesPerTick);
      const herbGain = Math.max(
        0,
        Math.floor((targetTicks / 2) * rates.caveGatherMult) - Math.floor((sec.completedTicks / 2) * rates.caveGatherMult)
      );
      const hpMax = calcMaxHp(cur);
      const spMax = calcMaxSp(cur);
      const hpGain = Math.floor(hpMax * 0.03 * deltaTicks);
      const spGain = Math.floor(spMax * 0.04 * deltaTicks);

      const finalCult = sec.gainedCult + cultGain;
      const finalStones = sec.gainedStones + stoneGain;
      const finalHerbs = sec.gainedHerbs + herbGain;

      setS(prev => {
        const prevSec = prev.seclusion;
        if (!prevSec || !prevSec.active || prevSec.completedTicks !== sec.completedTicks) return prev;

        const nextInv = herbGain > 0
          ? (prev.inv.some(i => i.id === 'herb')
              ? prev.inv.map(i => (i.id === 'herb' ? { ...i, qty: i.qty + herbGain } : i))
              : [...prev.inv, { id: 'herb', qty: herbGain }])
          : prev.inv;

        return {
          ...prev,
          cult: prev.cult + cultGain,
          stones: prev.stones + stoneGain,
          totalStones: prev.totalStones + stoneGain,
          hp: Math.min(calcMaxHp(prev), prev.hp + hpGain),
          sp: Math.min(calcMaxSp(prev), prev.sp + spGain),
          inv: nextInv,
          isSecluding: !isFinished,
          totalSeclude: isFinished ? prev.totalSeclude + 1 : prev.totalSeclude,
          secludeTurns: Math.max(0, sec.totalTicks - targetTicks),
          seclusion: {
            ...prevSec,
            active: !isFinished,
            completedTicks: targetTicks,
            gainedCult: finalCult,
            gainedStones: finalStones,
            gainedHerbs: finalHerbs,
          },
        };
      });

      if (isFinished) {
        playSound('loot', isMuted);
        addLog(
          `✦ 闭关潜修圆满出关！历时 ${sec.durationHours} 小时，累计积淀修为 +${finalCult}、灵石 +${finalStones}、灵草 +${finalHerbs}。`,
          'gold'
        );
      } else if (deltaTicks >= 2) {
        addLog(
          `✦ 闭关潜修结算（${deltaTicks} 轮）：修为 +${cultGain}，灵石 +${stoneGain}${herbGain > 0 ? `，灵草 +${herbGain}` : ''}。`,
          'info'
        );
      } else if (deltaTicks === 1) {
        addFloat(`闭关 +${cultGain}修为 / +${stoneGain}灵石`, '#c4b0ff');
        if (targetTicks % 10 === 0) {
          addLog(
            `闭关吐纳周天运转，定时领取修为 +${cultGain}、灵石 +${stoneGain}${herbGain > 0 ? `、灵草 +${herbGain}` : ''}（本次累计修为 +${finalCult}）。`,
            'info'
          );
        }
      }
    };

    processSeclusionTick();
    const timer = window.setInterval(processSeclusionTick, 1000);
    return () => window.clearInterval(timer);
  }, [S.seclusion?.active, isMuted]);

  // Auto Meditation (筑基期解锁：每 1 秒自动吐纳打坐)
  const autoMeditateUnlocked = S.realm >= 6;
  const autoMeditateEnabled = Boolean(S.autoMeditate);
  const autoMeditatePauseReason = S.seclusion?.active
    ? '闭关潜修中已暂停'
    : S.curZone !== -1
    ? '秘境探索战斗中已暂停'
    : S.tribulationActive || activeModal === 'breakthrough'
    ? '破境试炼中已暂停'
    : null;
  const autoMeditateRunning = autoMeditateUnlocked && autoMeditateEnabled && !autoMeditatePauseReason;

  const flushAutoMedBatch = () => {
    const batch = autoMedBatchRef.current;
    if (batch.rounds > 0) {
      addLog(
        `✦ 自动打坐吐纳 ${batch.rounds} 轮：累计修为 +${batch.cult}，凝练灵石 +${batch.stones}。`,
        'info'
      );
      autoMedBatchRef.current = { rounds: 0, cult: 0, stones: 0 };
    }
  };

  const toggleAutoMeditate = () => {
    playSound('click', isMuted);
    if (S.realm < 6) {
      addLog('需突破至【筑基初期】方可解锁自动打坐。', 'system');
      return;
    }
    const nextVal = !S.autoMeditate;
    if (!nextVal) {
      flushAutoMedBatch();
      addLog('✦ 已关闭自动打坐，转为手动吐纳。', 'info');
    } else {
      addLog(
        autoMeditatePauseReason
          ? `✦ 已开启自动打坐（当前${autoMeditatePauseReason}，脱离后将自动恢复运转）。`
          : '✦ 已开启自动打坐，每 1 秒自动吐纳灵气并凝练灵石！',
        'dao'
      );
    }
    setS(prev => ({ ...prev, autoMeditate: nextVal }));
  };

  useEffect(() => {
    if (!autoMeditateRunning) {
      flushAutoMedBatch();
      return;
    }

    const runAutoMeditateTick = () => {
      const cur = SRef.current;
      if (
        cur.realm < 6 ||
        !cur.autoMeditate ||
        cur.seclusion?.active ||
        cur.curZone !== -1 ||
        cur.tribulationActive
      ) {
        return;
      }

      const cave = CAVE_LEVELS[cur.caveLv] || CAVE_LEVELS[0];
      const baseRaw = Math.floor(15 + Math.random() * 20 + cur.realm * 4);
      const gainedCult = Math.floor(baseRaw * calcEff(cur) * (1 + cave.cultBonus));
      const spGain = Math.floor(3 + Math.random() * 5 + cur.wit / 3);
      const baseStone = Math.floor((8 + cur.realm * 5 + cave.cultBonus * 25) * (0.9 + Math.random() * 0.35));

      let witDelta = 0;
      if (Math.random() < 0.02 + cur.luck * 0.002) {
        witDelta += 1;
        addLog('✦ [自动打坐] 灵台忽而开阔，妙理顿悟！悟性+1！', 'dao');
      }

      let stoneGain = baseStone;
      let fullHeal = false;
      if (Math.random() < 0.08 + cur.luck * 0.004) {
        const opt = Math.random();
        if (opt < 0.25) {
          witDelta += 1;
          addLog('✦ [自动打坐] 偶遇白发剑仙指点周天穴道，悟性 +1！', 'dao');
        } else if (opt < 0.72) {
          const extraStone = Math.floor(120 + cur.realm * 45 + Math.random() * (140 + cur.realm * 30));
          stoneGain += extraStone;
          addLog(`✦ [自动打坐] 得天降陨铁碎，于坊市售换灵石 +${extraStone}！`, 'gold');
          addFloat(`+${extraStone} 灵石`, '#fbbf24');
        } else {
          fullHeal = true;
          addLog('✦ [自动打坐] 气脉通融灵液生津，气血与灵力皆臻圆满！', 'success');
        }
      }

      const willAutoAlchLevelUp = (() => {
        if (!cur.autoAlchemy || cur.recipes.length === 0 || cur.alchemyLv >= 10) return null;
        let simHerbs = cur.inv.find(i => i.id === 'herb')?.qty || 0;
        let simExp = cur.alchemyExp;
        const learned = RECIPES.filter(r => cur.recipes.includes(r.id));
        learned.forEach(rcp => {
          if (simHerbs >= rcp.need) {
            simHerbs -= rcp.need;
            simExp += 2;
          }
        });
        return simExp >= cur.alchemyLv * 50 ? cur.alchemyLv + 1 : null;
      })();

      setS(prev => {
        if (prev.realm < 6 || !prev.autoMeditate) return prev;
        const season = (prev.season + 1) % 4;
        const year = season === 0 ? prev.year + 1 : prev.year;
        const maxHp = calcMaxHp(prev);
        const maxSp = calcMaxSp(prev);

        let nextInv = prev.inv.map(i => ({ ...i }));
        let totalAlchemy = prev.totalAlchemy;
        let alchemyExp = prev.alchemyExp;
        let alchemyLv = prev.alchemyLv;

        if (prev.autoAlchemy && prev.recipes.length > 0) {
          const learned = RECIPES.filter(r => prev.recipes.includes(r.id));
          const formBonus = getFormationBonus(prev);
          const sectTech = getSectTechBonus(prev);
          const rate = 0.65 + prev.wit * 0.01 + (prev.sect === 'dan' ? 0.2 : 0) + (formBonus.alchemy || 0) + (sectTech.effect === 'alchemy' && sectTech.val ? sectTech.val : 0);

          learned.forEach(rcp => {
            const itemInInv = nextInv.find(i => i.id === 'herb');
            if (!itemInInv || itemInInv.qty < rcp.need) return;

            itemInInv.qty -= rcp.need;
            if (itemInInv.qty <= 0) {
              nextInv = nextInv.filter(i => i.id !== 'herb');
            }

            if (Math.random() < rate) {
              const yield_ = rcp.yield + (Math.random() < prev.luck * 0.01 ? 1 : 0);
              const alchBonus = Math.min(3, Math.floor((alchemyLv - 1) / 2)) * 0.05;
              const roll = Math.random() - prev.luck * 0.005 - alchBonus;
              const bonusYield = roll < 0.15 ? 1 : 0;
              const existingResult = nextInv.find(i => i.id === rcp.result);
              if (existingResult) existingResult.qty += yield_ + bonusYield;
              else nextInv.push({ id: rcp.result, qty: yield_ + bonusYield });
              totalAlchemy++;
              alchemyExp += 3;
            } else {
              alchemyExp += 1;
            }
          });

          const needed = alchemyLv * 50;
          if (alchemyExp >= needed && alchemyLv < 10) {
            alchemyExp -= needed;
            alchemyLv++;
          }
        }

        return {
          ...prev,
          cult: prev.cult + gainedCult,
          sp: fullHeal ? maxSp : Math.min(maxSp, prev.sp + spGain),
          hp: fullHeal ? maxHp : prev.hp,
          wit: prev.wit + witDelta,
          stones: prev.stones + stoneGain,
          totalStones: prev.totalStones + stoneGain,
          season,
          year,
          turn: prev.turn + 1,
          sectCompetitionCd: Math.max(0, (prev.sectCompetitionCd || 0) - 1),
          masterTeachCd: Math.max(0, (prev.masterTeachCd || 0) - 1),
          sectStipendCd: Math.max(0, (prev.sectStipendCd || 0) - 1),
          inv: nextInv,
          totalAlchemy,
          alchemyExp,
          alchemyLv,
        };
      });

      if (willAutoAlchLevelUp !== null) {
        addLog(`[自动炼丹] 炼丹奇才！炼丹术趋近等级 ${willAutoAlchLevelUp}！`, 'success');
      }

      if (activeTabRef.current === 'cultivate') {
        setAnimTrigger(v => !v);
        addFloat(`+${gainedCult} 修为`, '#5ab8f0');
      }

      autoMedBatchRef.current.rounds += 1;
      autoMedBatchRef.current.cult += gainedCult;
      autoMedBatchRef.current.stones += stoneGain;

      if (autoMedBatchRef.current.rounds >= 10) {
        flushAutoMedBatch();
      }
    };

    const timer = window.setInterval(runAutoMeditateTick, 1000);
    return () => {
      window.clearInterval(timer);
      flushAutoMedBatch();
    };
  }, [autoMeditateRunning]);

  const startSeclusion = (hours: number) => {
    playSound('click', isMuted);
    if (S.seclusion?.active) {
      addLog('道友正在闭关潜修中，请先出关或等待闭关圆满。', 'system');
      return;
    }
    const clampedHours = Math.max(1, Math.min(8, Math.floor(hours)));
    const startTime = Date.now();
    const endTime = startTime + clampedHours * 3600 * 1000;
    const totalTicks = clampedHours * 120;
    setNowMs(startTime);

    setS(prev => ({
      ...prev,
      isSecluding: true,
      secludeTurns: totalTicks,
      seclusion: {
        active: true,
        startTime,
        endTime,
        durationHours: clampedHours,
        totalTicks,
        completedTicks: 0,
        gainedCult: 0,
        gainedStones: 0,
        gainedHerbs: 0,
      },
    }));

    addLog(
      `✦ 封闭洞府石门，开启【${clampedHours}小时】闭关潜修！将按当前增益自动积累修为，并每 30 秒定时领取灵石与灵草。`,
      'dao'
    );
  };

  const stopSeclusionEarly = () => {
    playSound('click', isMuted);
    const sec = S.seclusion;
    if (!sec || !sec.active) return;

    const countCompleted = sec.completedTicks >= 1;
    addLog(
      `✦ 提前破关而出！本次闭关共积累修为 +${sec.gainedCult}、灵石 +${sec.gainedStones}、灵草 +${sec.gainedHerbs}。`,
      'info'
    );

    setS(prev => ({
      ...prev,
      isSecluding: false,
      secludeTurns: 0,
      totalSeclude: countCompleted ? prev.totalSeclude + 1 : prev.totalSeclude,
      seclusion: {
        ...(prev.seclusion || sec),
        active: false,
      },
    }));
  };

  const upgradeCaveDwelling = () => {
    playSound('click', isMuted);
    if (!caveNext) return;
    if (S.stones < caveNext.cost) {
      addLog(`灵石匮乏，修缮乾坤阵需要 ${caveNext.cost} 灵石。`, 'danger');
      return;
    }
    addLog(`✦ 吐纳聚灵！本尊成功修筑并扩充洞府至【${caveNext.name}】！`, 'success');
    setS(prev => ({
      ...prev,
      stones: prev.stones - caveNext.cost,
      caveLv: prev.caveLv + 1
    }));
  };

  // Pets
  const buyPetCompanion = (pt: typeof PET_TYPES[0]) => {
    playSound('click', isMuted);
    if (S.stones < pt.price) {
      addLog('纳兽灵石契不足，需要灵石 ' + pt.price, 'danger');
      return;
    }
    if (S.pets.some(x => x.id === pt.id)) {
      addLog('你命格星空中已有同宗瑞兽守护。', 'system');
      return;
    }
    addLog(`✦ 契约达成！上古神裔【${pt.name}】灵蛋破碎，化生追随！`, 'success');
    setS(prev => ({
      ...prev,
      stones: prev.stones - pt.price,
      pets: [...prev.pets, { id: pt.id, lv: 1, affinity: 10, exp: 0 }]
    }));
  };

  const feedSelectedPet = (petId: string) => {
    playSound('click', isMuted);
    const companion = S.pets.find(x => x.id === petId);
    if (!companion) return;

    let targetFood = 'pet_food';
    let value = 30;
    let count = countItem('pet_food');
    if (count <= 0) {
      targetFood = 'pet_food_adv';
      value = 100;
      count = countItem('pet_food_adv');
    }
    if (count <= 0) {
      targetFood = 'pet_food_myth';
      value = 350;
      count = countItem('pet_food_myth');
    }
    if (count <= 0) {
      addLog('囊袋内并无豢养灵宠的【灵兽丹】、【天灵丹】或【神兽仙粮】。', 'danger');
      return;
    }

    let nextInv = [...S.inv];
    const targetIdx = nextInv.findIndex(i => i.id === targetFood);
    if (targetIdx !== -1) {
      nextInv[targetIdx].qty--;
      if (nextInv[targetIdx].qty <= 0) {
        nextInv = nextInv.filter(i => i.id !== targetFood);
      }
    }

    const nextPets = S.pets.map(p => {
      if (p.id === petId) {
        let nextExp = (p.exp || 0) + value;
        let nextLv = p.lv;
        let nextAffinity = p.affinity + 2;
        while (nextExp >= nextLv * 60) {
          nextExp -= nextLv * 60;
          nextLv += 1;
          nextAffinity += 3;
          addLog(`★ 灵宠【${PET_TYPES.find(x => x.id === p.id)?.name}】吃饱灵丸，实力突破升级至 Lv ${nextLv}！`, 'success');
        }
        return { ...p, lv: nextLv, exp: nextExp, affinity: nextAffinity };
      }
      return p;
    });

    setS(prev => ({ ...prev, inv: nextInv, pets: nextPets }));
    addLog(`喂养神裔，灵宠吸纳灵丹经验 +${value}，羁绊深化。`, 'info');
  };

  const setCompanionActive = (petId: string) => {
    playSound('click', isMuted);
    const nextPet = S.activePet === petId ? null : petId;
    setS(prev => ({ ...prev, activePet: nextPet }));
    if (nextPet) {
      const petName = PET_TYPES.find(x => x.id === petId)?.name || '神裔';
      addLog(`✦ 驱指飞出神兽契约！【${petName}】伏首随行出击！`, 'success');
      addFloat(`✨ ${petName} 战吼出击！`, '#c084fc');
    } else {
      addLog('收回法契，将神裔伙伴送回心海修养。', 'system');
      addFloat('💫 战宠回收心海', '#94a3b8');
    }
  };

  // Formations/Arrays
  const setupFormation = (form: typeof FORMATIONS[0]) => {
    playSound('click', isMuted);
    if (S.stones < form.cost) {
      addLog('阵盘极其奇玄，灵石能量储备不足以驱动。', 'danger');
      return;
    }
    const [matType, matQtyStr] = form.matCost.split(':');
    const matQty = parseInt(matQtyStr || '1');
    const ownedMat = countItem(matType);

    if (ownedMat < matQty) {
      const matName = ITEMS.find(x => x.id === matType)?.name || matType;
      addLog(`材料匮乏！无法构筑聚贤之碑，缺少 【${matName}】 ×${matQty}`, 'danger');
      return;
    }

    let nextInv = [...S.inv];
    const targetIdx = nextInv.findIndex(i => i.id === matType);
    if (targetIdx !== -1) {
      nextInv[targetIdx].qty -= matQty;
      if (nextInv[targetIdx].qty <= 0) {
        nextInv = nextInv.filter(i => i.id !== matType);
      }
    }

    const nextActiveFormations = S.activeFormations.includes(form.id)
      ? S.activeFormations
      : [...S.activeFormations, form.id];
    const prevSynergies = getActiveSynergies(S.activeFormations).map(x => x.id);
    const newlyActivatedSynergies = getActiveSynergies(nextActiveFormations).filter(
      syn => !prevSynergies.includes(syn.id)
    );

    addLog(`✦ 太玄镇海阵列立！法印开启：【${form.name}】守护中枢！`, 'success');
    addFloat(`✦ 启阵【${form.name}】周天流转`, '#f59e0b');

    if (newlyActivatedSynergies.length > 0) {
      playSound('breakthrough', isMuted);
      newlyActivatedSynergies.forEach(syn => {
        addLog(`✦ 金光贯斗！阵法连携觉醒：【${syn.name}】（${syn.bonusLabels.join(' · ')}）！`, 'gold');
        addFloat(`✨ 连携觉醒：${syn.name}`, '#fbbf24');
      });
    }

    setS(prev => ({
      ...prev,
      stones: prev.stones - form.cost,
      inv: nextInv,
      activeFormations: prev.activeFormations.includes(form.id)
        ? prev.activeFormations
        : [...prev.activeFormations, form.id]
    }));
  };

  // Artifact Crafting, Enhancing & Enchantments
  const craftArtifact = (bp: ArtifactBlueprint) => {
    const ownedBps = S.blueprints || [];
    const curLv = S.artifactLv || 1;
    if (!ownedBps.includes(bp.id)) {
      addLog(`尚未掌握【${bp.name}】，可在万宝坊市、宗门秘藏或秘境中获取。`, 'danger');
      return;
    }
    if (curLv < bp.minLevel) {
      addLog(`炼器火候不足！铸造【${bp.name}】需要炼器坊达到 Lv.${bp.minLevel}。`, 'danger');
      return;
    }
    if (S.stones < bp.stoneCost) {
      addLog(`灵石匮乏，熔炉启火需要 ${bp.stoneCost} 灵石。`, 'danger');
      return;
    }
    for (const mat of bp.materials) {
      if (countItem(mat.id) < mat.qty) {
        const matName = ITEMS.find(x => x.id === mat.id)?.name || mat.id;
        addLog(`仙材不足！缺少【${matName}】×${mat.qty}。`, 'danger');
        return;
      }
    }

    let nextInv = S.inv.map(i => ({ ...i }));
    for (const mat of bp.materials) {
      const idx = nextInv.findIndex(i => i.id === mat.id);
      if (idx !== -1) {
        nextInv[idx].qty -= mat.qty;
      }
    }
    nextInv = nextInv.filter(i => i.qty > 0);

    const existing = nextInv.find(i => i.id === bp.result);
    if (existing) existing.qty += 1;
    else nextInv.push({ id: bp.result, qty: 1 });

    const roll = Math.random() - S.luck * 0.005 - (curLv - 1) * 0.03;
    let bonusLv = 0;
    let qualityLabel = '凡品精铸';
    if (roll < 0.08) {
      bonusLv = 2;
      qualityLabel = '天品神兵';
      playSound('breakthrough', isMuted);
      addLog(`✦✦ 赤霞冲霄！器成引动天地共鸣，锻出【${qualityLabel}】！✦✦`, 'gold');
    } else if (roll < 0.30) {
      bonusLv = 1;
      qualityLabel = '宝器佳作';
      playSound('loot', isMuted);
    } else {
      playSound('loot', isMuted);
    }

    const prevEquipLv = S.equipLv[bp.result] || 0;
    const nextEquipLv = bonusLv > 0 && bonusLv > prevEquipLv
      ? { ...S.equipLv, [bp.result]: bonusLv }
      : S.equipLv;

    const expAdded = 18 + bp.minLevel * 12;
    let nextExp = (S.artifactExp || 0) + expAdded;
    let nextLv = curLv;
    const req = nextLv * 60;
    if (nextExp >= req && nextLv < 10) {
      nextExp -= req;
      nextLv++;
      addLog(`[器道升华] 地火纯青，晋升炼器宗师 Lv.${nextLv}！`, 'success');
    }

    const resultItem = ITEMS.find(x => x.id === bp.result);
    const bonuses = updateEquipmentBonuses(S.equipped, nextEquipLv);
    addLog(`⚒ 锤落星飞！成功铸造【${resultItem?.name || bp.result}】[${qualityLabel}]${bonusLv > 0 && bonusLv > prevEquipLv ? `，灵阶直达 +${bonusLv}` : ''}。炼器经验 +${expAdded}。`, 'success');
    addFloat(`✦ 铸成【${resultItem?.name || bp.result}】`, bonusLv >= 2 ? '#fbbf24' : '#f59e0b');

    setS(prev => ({
      ...prev,
      stones: prev.stones - bp.stoneCost,
      inv: nextInv,
      equipLv: nextEquipLv,
      artifactExp: nextExp,
      artifactLv: nextLv,
      totalForged: (prev.totalForged || 0) + 1,
      ...bonuses,
    }));
  };

  const upgradeEquipment = (itemId: string) => {
    const itemDef = ITEMS.find(x => x.id === itemId);
    if (!itemDef) return;
    const isEquipped = Object.values(S.equipped || {}).includes(itemId);
    const inInv = S.inv.some(i => i.id === itemId && i.qty > 0);
    if (!isEquipped && !inInv) return;

    const curLv = S.equipLv[itemId] || 0;
    if (curLv >= 10) {
      addLog(`【${itemDef.name}】已淬炼至极境 +10。`, 'system');
      return;
    }

    const matId = curLv < 5 ? 'stone_up' : 'stone_high';
    const matQty = curLv < 5 ? 1 + Math.floor(curLv / 2) : 1 + Math.floor((curLv - 5) / 2);
    const stoneCost = (curLv + 1) * (curLv < 5 ? 120 : 280);
    const matName = ITEMS.find(x => x.id === matId)?.name || matId;

    if (countItem(matId) < matQty) {
      addLog(`淬炼材料不足！需要【${matName}】×${matQty}。`, 'danger');
      return;
    }
    if (S.stones < stoneCost) {
      addLog(`灵石不足！强化需要 ${stoneCost} 灵石。`, 'danger');
      return;
    }

    const nextInv = S.inv
      .map(i => (i.id === matId ? { ...i, qty: i.qty - matQty } : { ...i }))
      .filter(i => i.qty > 0);
    const nextEquipLv = { ...S.equipLv, [itemId]: curLv + 1 };
    const bonuses = updateEquipmentBonuses(S.equipped, nextEquipLv);

    const expAdded = 10 + curLv * 3;
    let nextExp = (S.artifactExp || 0) + expAdded;
    let nextLv = S.artifactLv || 1;
    const req = nextLv * 60;
    if (nextExp >= req && nextLv < 10) {
      nextExp -= req;
      nextLv++;
      addLog(`[器道升华] 地火纯青，晋升炼器宗师 Lv.${nextLv}！`, 'success');
    }

    playSound('breakthrough', isMuted);
    addLog(`✦ 炉火淬锋！【${itemDef.name}】强化成功，晋升至 +${curLv + 1}！炼器经验 +${expAdded}。`, 'success');
    addFloat(`${itemDef.name} +${curLv + 1}`, '#38bdf8');

    setS(prev => ({
      ...prev,
      stones: prev.stones - stoneCost,
      inv: nextInv,
      equipLv: nextEquipLv,
      artifactExp: nextExp,
      artifactLv: nextLv,
      ...bonuses,
    }));
  };

  const triggerEnchantment = (itemId: string, preferredMat?: 'enchant_stone' | 'enchant_crystal') => {
    playSound('click', isMuted);
    const isEquipped = Object.values(S.equipped || {}).includes(itemId);
    const itemInInv = S.inv.find(i => i.id === itemId);
    const itemDef = ITEMS.find(x => x.id === itemId);
    if ((!itemInInv && !isEquipped) || !itemDef) return;

    let material: 'enchant_stone' | 'enchant_crystal' = preferredMat || 'enchant_stone';
    let count = countItem(material);
    if (!preferredMat && count <= 0) {
      material = 'enchant_crystal';
      count = countItem('enchant_crystal');
    }

    if (count <= 0) {
      const needName = preferredMat === 'enchant_crystal' ? '附魔水晶' : preferredMat === 'enchant_stone' ? '附魔石' : '附魔石/附魔水晶';
      addLog(`法鼎无附魔灵物！缺少【${needName}】。`, 'danger');
      return;
    }

    const stoneCost = material === 'enchant_crystal' ? 400 : 150;
    if (S.stones < stoneCost) {
      addLog(`灵石匮乏，阵图启明需要 ${stoneCost} 灵石。`, 'danger');
      return;
    }

    const nextInv = S.inv
      .map(i => (i.id === material ? { ...i, qty: i.qty - 1 } : { ...i }))
      .filter(i => i.qty > 0);

    const types = ['攻击', '防御', '生命'];
    const chosenType = types[Math.floor(Math.random() * types.length)];
    const rollMin = material === 'enchant_crystal' ? 10 : 4;
    const rollSpan = material === 'enchant_crystal' ? 25 : 12;
    const bonus = Math.floor(Math.random() * rollSpan) + rollMin + Math.floor(((S.artifactLv || 1) - 1) * 1.5);

    const nextEnchants = { ...S.enchantSlots, [itemId]: { type: chosenType, bonus } };
    const expAdded = material === 'enchant_crystal' ? 18 : 8;
    let nextExp = (S.artifactExp || 0) + expAdded;
    let nextLv = S.artifactLv || 1;
    const req = nextLv * 60;
    if (nextExp >= req && nextLv < 10) {
      nextExp -= req;
      nextLv++;
      addLog(`[器道升华] 地火纯青，晋升炼器宗师 Lv.${nextLv}！`, 'success');
    }

    addLog(`✦ 玄元仙火淬炼！【${itemDef.name}】附魔成功，获：[${chosenType} +${bonus}] 铭纹！炼器经验 +${expAdded}。`, 'success');
    addFloat(`铭纹：${chosenType}+${bonus}`, '#c084fc');

    setS(prev => ({
      ...prev,
      stones: prev.stones - stoneCost,
      inv: nextInv,
      enchantSlots: nextEnchants,
      artifactExp: nextExp,
      artifactLv: nextLv,
    }));
  };

  // Dao / Spirit dew
  const cmdDaoMeditate = () => {
    playSound('meditate', isMuted);
    const insights = [
      '仰观九霄，悟乾坤万化之流，道祖坐看白云长。',
      '闭息灵台，万重雷霆不过弹指浮光，尘心洗练。',
      '草木枯荣皆为定数。你似明悟，灵机聚引！',
      '听松涛，看江海，凡人百年如孤鹤掠云，顿感虚无。'
    ];

    const pick = insights[Math.floor(Math.random() * insights.length)];
    const addedCount = S.daoComprehend + 1;

    let luckGain = 0;
    if (Math.random() < 0.05 + S.luck * 0.002) {
      luckGain = 1;
      addLog('✦ 大道无极！灵机忽然自天外钻入灵台，你的气运永久 +1！', 'dao');
    }

    addLog(`☯ ${pick}。道心锤砺，感悟次数 +1。`, 'dao');
    setS(prev => ({ ...prev, daoComprehend: addedCount, luck: prev.luck + luckGain }));
    advanceTime({});
  };

  const lockDaoHeart = (heartId: string) => {
    playSound('breakthrough', isMuted);
    if (S.daoHeart) {
      addLog('灵心已定，法则凝聚无可更改。', 'danger');
      return;
    }
    if (S.daoComprehend < 3) {
      addLog('道法底蕴浅薄！凝聚一方法心印记需要悟道感悟达 3 次。', 'danger');
      return;
    }
    const target = DAO_HEART.find(x => x.id === heartId);
    if (!target) return;

    addLog(`✦✦ 法道凝聚！本尊确立凝聚【${target.name}】道心！✦✦`, 'success');
    setS(prev => ({
      ...prev,
      daoHeart: heartId,
      daoComprehend: prev.daoComprehend - 3
    }));
  };

  const harvestSpiritDew = () => {
    playSound('click', isMuted);
    if (S.exploreEnergy < 15) {
      addLog('神疲体弱，无灵识法宝辅佐探索露珠。', 'danger');
      return;
    }
    const roll = Math.random();
    let acquired: typeof SPIRIT_ITEMS[0] | null = null;
    
    if (roll < 0.45) acquired = SPIRIT_ITEMS[0]; //天地灵露
    else if (roll < 0.70) acquired = SPIRIT_ITEMS[1]; //九幽花
    else if (roll < 0.90) acquired = SPIRIT_ITEMS[2]; //天星石
    else acquired = SPIRIT_ITEMS[3]; //万物精华

    if (!acquired) return;

    let nextSpirit = [...S.spiritItems];
    const existing = nextSpirit.find(x => x.id === acquired!.id);
    if (existing) {
      existing.qty++;
    } else {
      nextSpirit.push({ id: acquired.id, qty: 1 });
    }

    addLog(`✦ 运开双目寻遍圣池！惊喜采获天材地宝【${acquired.name}】！`, 'success');
    addFloat(acquired.name, '#10b981');
    advanceTime({
      exploreEnergy: S.exploreEnergy - 15,
      spiritItems: nextSpirit
    });
  };

  const refineSpiritItem = (itemId: string, idx: number) => {
    playSound('loot', isMuted);
    const def = SPIRIT_ITEMS.find(x => x.id === itemId);
    if (!def) return;

    let nextSpirit = [...S.spiritItems];
    nextSpirit[idx].qty--;
    if (nextSpirit[idx].qty <= 0) {
      nextSpirit = nextSpirit.filter(x => x.id !== itemId);
    }

    let cultGain = 0;
    let boneGain = 0;
    let witGain = 0;

    if (def.effect === 'cult') cultGain = def.val;
    if (def.effect === 'bone') boneGain = def.val;
    if (def.effect === 'wit') witGain = def.val;
    if (def.effect === 'all') {
      boneGain = 1;
      witGain = 1;
    }

    addLog(`炼化【${def.name}】！道源滋补本尊。`, 'success');
    if (cultGain > 0) addLog(`修为大进 +${cultGain}！`, 'success');
    if (boneGain > 0) addLog(`根骨造化 +${boneGain}！`, 'success');
    if (witGain > 0) addLog(`神魂悟性 +${witGain}！`, 'success');

    setS(prev => ({
      ...prev,
      spiritItems: nextSpirit,
      cult: prev.cult + cultGain,
      bone: prev.bone + boneGain,
      wit: prev.wit + witGain
    }));
  };

  const manualSave = () => {
    playSound('loot', isMuted);
    try {
      localStorage.setItem('xiuxian_save', JSON.stringify(S));
      addLog('天道记录宝盒神魂同步成功！仙印存档留存。', 'gold');
    } catch {
      addLog('乾坤空间已满，存档失败。', 'danger');
    }
  };

  const hardReset = () => {
    playSound('fail', isMuted);
    if (confirm('仙印尽碎，转世重头再来？一切积累皆化尘埃。')) {
      localStorage.removeItem('xiuxian_save');
      window.location.reload();
    }
  };

  const activeFormTitles = S.activeFormations.map(fid => FORMATIONS.find(x => x.id === fid)?.name).filter(Boolean);
  const activeSynergies = getActiveSynergies(S.activeFormations);
  const synergyBonusTotals = activeSynergies.reduce<Record<string, number>>((acc, syn) => {
    Object.entries(syn.effects).forEach(([k, v]) => {
      acc[k] = (acc[k] || 0) + v;
    });
    return acc;
  }, {});
  const activeSynergyNames = activeSynergies.map(s => s.name);

  const totalInvQty = S.inv.reduce((sum, i) => sum + i.qty, 0);
  const btChancePct = rNext
    ? Math.min(96, (rNext.baseChance + S.wit * 0.012 + S.btBoost + (S.season === 3 ? 0.03 : 0)) * 100)
    : 100;
  const cultProgressPct = rNext ? Math.min(100, (S.cult / rNext.cult) * 100) : 100;
  const canAttemptBreakthrough = Boolean(rNext && S.cult >= rNext.cult);

  const categorizeItem = (item: Item): 'pill' | 'equip' | 'mat' | 'manual' | 'recipe' | 'blueprint' => {
    if (['atk', 'def', 'hp', 'eff'].includes(item.effect)) return 'equip';
    if (item.effect === 'recipe') return 'recipe';
    if (item.effect === 'blueprint') return 'blueprint';
    if (item.effect === 'hm' || item.id.includes('manual')) return 'manual';
    if (['mat', 'enchant', 'petFood'].includes(item.effect)) return 'mat';
    return 'pill';
  };

  const getItemDisplayMeta = (item: Item) => {
    if (item.effect === 'cult') return { color: 'text-[#b79eff]', label: '修灵' };
    if (['heal', 'fullHeal'].includes(item.effect)) return { color: 'text-emerald-400', label: '生息' };
    if (['spHeal', 'spBoost', 'energy'].includes(item.effect)) return { color: 'text-cyan-400', label: '灵元' };
    if (item.effect === 'atk') return { color: 'text-rose-400', label: '法器' };
    if (item.effect === 'def') return { color: 'text-teal-400', label: '护甲' };
    if (item.effect === 'eff') return { color: 'text-amber-300', label: '辅道' };
    if (['btBoost', 'trib'].includes(item.effect)) return { color: 'text-amber-400', label: '辟劫' };
    if (['dao', 'luck'].includes(item.effect)) return { color: 'text-pink-300', label: '道韵' };
    if (item.effect === 'petFood') return { color: 'text-pink-400', label: '灵宠' };
    if (item.id.startsWith('ore_')) return { color: 'text-orange-300', label: '灵矿' };
    if (['mat', 'enchant'].includes(item.effect)) return { color: 'text-orange-400', label: '仙材' };
    if (item.effect === 'recipe') return { color: 'text-sky-300', label: '丹方' };
    if (item.effect === 'blueprint') return { color: 'text-amber-300', label: '图谱' };
    if (item.effect === 'hm' || item.id.includes('manual')) return { color: 'text-violet-300', label: '心诀' };
    return { color: 'text-zinc-200', label: '杂物' };
  };

  return (
    <div className="relative h-[100dvh] w-full select-none overflow-hidden font-serif bg-[#05050a] text-zinc-100 flex flex-col">

      {/* Subtle Ambient Aura */}
      <div className="fixed top-0 left-1/4 w-[420px] h-[420px] rounded-full filter blur-[130px] aurora-glow-1 pointer-events-none -z-10 opacity-70" />
      <div className="fixed bottom-0 right-1/4 w-[420px] h-[420px] rounded-full filter blur-[130px] aurora-glow-2 pointer-events-none -z-10 opacity-60" />

      {/* Floating Feedback Toasts */}
      <AnimatePresence>
        {floats.map(f => (
          <motion.span
            key={f.id}
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: -26, scale: 1.05 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="fixed z-50 pointer-events-none text-xs font-bold tracking-wider drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] font-serif"
            style={{ left: `${f.x}%`, top: `${f.y}%`, color: f.color }}
          >
            {f.text}
          </motion.span>
        ))}
      </AnimatePresence>

      {/* TOP BAR (Single-Row 3-Zone Header) */}
      <header className="h-12 lg:h-14 shrink-0 border-b border-white/[0.06] bg-[#080810]/90 backdrop-blur-md px-4 lg:px-7 flex items-center justify-between gap-3">
        {/* Zone 1: Title & Era */}
        <div className="flex items-center gap-2.5 lg:gap-3.5 min-w-0">
          <span className="text-lg lg:text-xl font-bold tracking-[0.22em] lg:tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-[#b89eff] via-[#e6b3d8] to-[#f5d060] whitespace-nowrap shrink-0">
            仙逆
          </span>
          <span className="text-zinc-700 hidden sm:inline" aria-hidden="true">·</span>
          <span className="text-xs text-zinc-400 font-sans tabular-nums whitespace-nowrap hidden sm:inline">
            开天 {S.year} 年 · {['春', '夏', '秋', '冬'][S.season]}
          </span>
          <span className="text-zinc-700" aria-hidden="true">·</span>
          <span className="text-xs font-medium text-[#b89eff] font-sans whitespace-nowrap truncate">
            {rCurrent.name}
          </span>
        </div>

        {/* Zone 2: Fast Global Modals (Desktop; mobile uses 百宝 tab) */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 font-sans">
          <button
            onClick={() => { playSound('click', isMuted); setActiveModal('inventory'); }}
            className="h-9 px-3.5 rounded-lg border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.06] hover:border-indigo-400/40 text-[13px] text-indigo-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 tabular-nums"
          >
            <ShoppingBag size={15} className="text-indigo-300" />
            <span>乾坤袋</span>
            <span className="text-xs text-zinc-400">({totalInvQty})</span>
          </button>
          <button
            onClick={() => { playSound('click', isMuted); setActiveModal('shop'); }}
            className="h-9 px-3.5 rounded-lg border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.06] hover:border-amber-400/40 text-[13px] text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            万宝坊市
          </button>
          <button
            onClick={() => { playSound('click', isMuted); setActiveModal('formations'); }}
            className={`h-9 px-3.5 rounded-lg border text-[13px] transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 tabular-nums ${
              activeSynergies.length > 0
                ? 'border-amber-400/50 bg-amber-500/10 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.18)] hover:border-amber-300'
                : 'border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.06] hover:border-purple-400/40 text-zinc-300'
            }`}
            title={activeSynergyNames.length > 0 ? `已激活连携: ${activeSynergyNames.join('、')}` : '打开守护阵盘'}
          >
            <span>守护阵盘</span>
            <span className="text-xs text-zinc-400">
              {S.activeFormations.length}/{FORMATIONS.length}
              {activeSynergies.length > 0 ? ` · 连携${activeSynergies.length}` : ''}
            </span>
          </button>
        </div>

        {/* Zone 3: System Actions & Mobile Stone Readout */}
        <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
          <span className="lg:hidden text-xs font-sans font-semibold text-amber-300 tabular-nums mr-1">
            {S.stones} 石
          </span>
          <button
            onClick={() => setIsMuted(prev => !prev)}
            className="h-8 w-8 lg:h-9 lg:w-9 rounded-lg border border-white/[0.08] hover:border-white/20 hover:bg-white/[0.05] flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
            title={isMuted ? '开启音效' : '静音'}
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <button
            onClick={manualSave}
            className="h-8 w-8 lg:h-9 lg:w-9 rounded-lg border border-white/[0.08] hover:border-blue-400/40 hover:bg-blue-500/10 flex items-center justify-center text-zinc-400 hover:text-blue-300 transition-colors cursor-pointer"
            title="立即存档"
          >
            <Save size={15} />
          </button>
          <button
            onClick={hardReset}
            className="h-8 w-8 lg:h-9 lg:w-9 rounded-lg border border-white/[0.08] hover:border-rose-400/40 hover:bg-rose-500/10 flex items-center justify-center text-zinc-400 hover:text-rose-300 transition-colors cursor-pointer"
            title="转世重修"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </header>

      {/* MAIN 3-COLUMN WORKSPACE */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">

        {/* LEFT COLUMN: CULTIVATOR STATUS SHEET */}
        <aside className={`${
          mobilePane === 'status' ? 'flex flex-1 min-h-0 overflow-hidden' : 'hidden'
        } lg:flex lg:flex-none w-full lg:w-[310px] xl:w-[330px] shrink-0 lg:border-r border-white/[0.06] bg-[#080811]/70 px-4 py-3.5 lg:px-5 lg:py-4 flex-col justify-between lg:justify-start gap-3 lg:gap-4 lg:overflow-y-auto`}>
          {/* Cultivator Header */}
          <div className="flex items-center justify-between gap-2.5 pb-3.5 border-b border-white/[0.05]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-purple-500/10 border border-purple-400/25 flex items-center justify-center shrink-0">
                <User size={19} className="text-[#b89eff]" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#c4b0ff] tracking-wider truncate">{rCurrent.name}</div>
                <div className="text-xs text-zinc-500 font-sans truncate mt-0.5">
                  {S.sect ? `${SECTS.find(x => x.id === S.sect)?.name || '仙门'} · ${['弟子', '执事', '长老', '宗主'][S.sectRank]}` : '散修道友'}
                </div>
              </div>
            </div>
            <div className="text-right shrink-0 font-sans">
              <div className="text-[11px] text-zinc-500">灵石</div>
              <div className="text-sm font-bold text-amber-300 tabular-nums">{S.stones}</div>
            </div>
          </div>

          {/* 4 Vital Progress Bars (2x2 compact on mobile, stacked on desktop) */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-2.5 lg:gap-0 lg:space-y-3 font-sans">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-zinc-400">气血</span>
                <span className="text-rose-300 font-medium tabular-nums">{S.hp} / {calcMaxHp()}</span>
              </div>
              <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                <div
                  className="h-full bg-rose-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (S.hp / calcMaxHp()) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-zinc-400">灵力</span>
                <span className="text-cyan-300 font-medium tabular-nums">{S.sp} / {calcMaxSp()}</span>
              </div>
              <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                <div
                  className="h-full bg-cyan-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (S.sp / calcMaxSp()) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-zinc-400">神识体力</span>
                <span className="text-amber-300 font-medium tabular-nums">{S.exploreEnergy} / {S.maxExploreEnergy}</span>
              </div>
              <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (S.exploreEnergy / S.maxExploreEnergy) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-zinc-400">境界修为</span>
                <span className="text-[#c4b0ff] font-medium tabular-nums">
                  {rNext ? `${S.cult} / ${rNext.cult}` : '圆满极境'}
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#9d7dff] to-[#e8a8d8] rounded-full transition-all duration-300"
                  style={{ width: `${cultProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* 2-Column Core Attribute Grid */}
          <div className="pt-3.5 border-t border-white/[0.05] grid grid-cols-2 gap-x-4 gap-y-2.5 font-sans text-xs">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">根骨</span>
              <span className="text-zinc-200 font-medium tabular-nums">{S.bone}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">悟性</span>
              <span className="text-zinc-200 font-medium tabular-nums">{S.wit}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">气运</span>
              <div className="flex items-center gap-1">
                <span className="text-amber-300 font-medium tabular-nums">{calcLuck()}</span>
                {(synergyBonusTotals.luck || 0) > 0 && (
                  <span
                    className="text-[10px] text-amber-300 bg-amber-500/15 border border-amber-400/40 px-1 rounded leading-tight tabular-nums"
                    title={`阵法连携气运加成: +${synergyBonusTotals.luck}`}
                  >
                    ☯+{synergyBonusTotals.luck}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">效率</span>
              <div className="flex items-center gap-1">
                <span className="text-purple-300 font-medium tabular-nums">+{(calcEff() * 100).toFixed(0)}%</span>
                {(synergyBonusTotals.cultEff || 0) > 0 && (
                  <span
                    className="text-[10px] text-amber-300 bg-amber-500/15 border border-amber-400/40 px-1 rounded leading-tight tabular-nums"
                    title={`阵法连携修炼效率加成: +${((synergyBonusTotals.cultEff || 0) * 100).toFixed(0)}%`}
                  >
                    ☯+{((synergyBonusTotals.cultEff || 0) * 100).toFixed(0)}%
                  </span>
                )}
              </div>
            </div>

            <div className="col-span-1 lg:col-span-2 flex items-center justify-between pt-2 border-t border-white/[0.04]">
              <span className="text-zinc-500">太初攻击</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-rose-400 font-semibold tabular-nums">{calcAtk()}</span>
                {((synergyBonusTotals.atkPct || 0) + (synergyBonusTotals.all || 0)) > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-500/15 text-amber-300 border border-amber-400/40 rounded text-[10px] leading-none tabular-nums"
                    title={`阵法连携攻击加成: +${(((synergyBonusTotals.atkPct || 0) + (synergyBonusTotals.all || 0)) * 100).toFixed(0)}%`}
                  >
                    <span>☯</span>
                    <span>+{(((synergyBonusTotals.atkPct || 0) + (synergyBonusTotals.all || 0)) * 100).toFixed(0)}%</span>
                  </span>
                )}
                {activePetType && ['atkPct', 'all', 'fireDmgPet'].includes(activePetType.bonus) && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-rose-500/10 text-rose-300 border border-rose-500/25 rounded text-[10px] leading-none tabular-nums"
                    title={`战宠【${activePetType.name}】加攻: +${((getPetBonus().atkPct || getPetBonus().all || getPetBonus().fireDmgPet || 0) * 100).toFixed(0)}%`}
                  >
                    <span>{activePetType.icon}</span>
                    <span>
                      {activePetType.bonus === 'all' ? '全' : activePetType.bonus === 'fireDmgPet' ? '火' : '攻'}+
                      {((getPetBonus().atkPct || getPetBonus().all || getPetBonus().fireDmgPet || 0) * 100).toFixed(0)}%
                    </span>
                  </motion.span>
                )}
              </div>
            </div>

            <div className="col-span-1 lg:col-span-2 flex items-center justify-between pt-2 lg:pt-0 border-t lg:border-t-0 border-white/[0.04]">
              <span className="text-zinc-500">九玄防御</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-emerald-400 font-semibold tabular-nums">{calcDef()}</span>
                {((synergyBonusTotals.defPct || 0) + (synergyBonusTotals.all || 0)) > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-500/15 text-amber-300 border border-amber-400/40 rounded text-[10px] leading-none tabular-nums"
                    title={`阵法连携防御加成: +${(((synergyBonusTotals.defPct || 0) + (synergyBonusTotals.all || 0)) * 100).toFixed(0)}%`}
                  >
                    <span>☯</span>
                    <span>+{(((synergyBonusTotals.defPct || 0) + (synergyBonusTotals.all || 0)) * 100).toFixed(0)}%</span>
                  </span>
                )}
                {activePetType && ['defPct', 'all', 'dodge', 'spRegen'].includes(activePetType.bonus) && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 rounded text-[10px] leading-none tabular-nums"
                    title={`战宠【${activePetType.name}】加防/辅: +${((getPetBonus().defPct || getPetBonus().all || getPetBonus().dodge || getPetBonus().spRegen || 0) * 100).toFixed(0)}%`}
                  >
                    <span>{activePetType.icon}</span>
                    <span>
                      {activePetType.bonus === 'all' ? '全' : activePetType.bonus === 'dodge' ? '闪' : activePetType.bonus === 'spRegen' ? '恢' : '防'}+
                      {((getPetBonus().defPct || getPetBonus().all || getPetBonus().dodge || getPetBonus().spRegen || 0) * 100).toFixed(0)}%
                    </span>
                  </motion.span>
                )}
              </div>
            </div>
          </div>

          {/* Slotted Equipment & Active Companions/Formations */}
          <div className="pt-2.5 lg:pt-3.5 border-t border-white/[0.05] space-y-2 font-sans text-xs">
            <div className="text-[11px] text-zinc-500 tracking-wider">装备与随行</div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-1.5 lg:gap-0 lg:space-y-2">
              {([
                { slot: 'weapon' as const, label: '武器', fallback: '未装备' },
                { slot: 'armor' as const, label: '防具', fallback: '未装备' },
                { slot: 'ring' as const, label: '指环', fallback: '未装备' },
                { slot: 'accessory' as const, label: '法宝', fallback: '未装备' },
              ]).map(({ slot, label, fallback }) => {
                const eqId = S.equipped?.[slot];
                const eqItem = eqId ? ITEMS.find(x => x.id === eqId) : null;
                const eqLv = eqId ? (S.equipLv[eqId] || 0) : 0;
                const ench = eqId ? S.enchantSlots[eqId] : null;
                return (
                  <div key={slot} className="flex items-center justify-between gap-2 group">
                    <span className="text-zinc-500 shrink-0">{label}</span>
                    <div className="flex items-center gap-1 min-w-0">
                      <span className={`truncate ${eqItem ? 'text-zinc-200' : 'text-zinc-600'}`} title={ench ? `铭纹：${ench.type}+${ench.bonus}` : undefined}>
                        {eqItem ? `${eqItem.name}${eqLv > 0 ? ` +${eqLv}` : ''}` : fallback}
                      </span>
                      {ench && (
                        <span className="text-[10px] text-purple-300/90 shrink-0">纹</span>
                      )}
                      {eqItem && (
                        <button
                          onClick={() => unequipItem(slot)}
                          className="text-[11px] text-rose-400 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity hover:text-rose-300 cursor-pointer shrink-0"
                        >
                          卸下
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 mt-2 border-t border-white/[0.04] grid grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-1.5 lg:gap-0 lg:space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500 shrink-0">洞府</span>
                <span className="text-amber-300 truncate tabular-nums">
                  {caveCurrent.name}
                  {S.seclusion?.active ? ` · 闭关 ${formatCountdown(S.seclusion.endTime - nowMs)}` : ''}
                </span>
              </div>
              {S.activeCompanion && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-500 shrink-0">随行</span>
                  <span className="text-amber-200 truncate">
                    {(S.relations || DEFAULT_RELATIONS).find(r => r.id === S.activeCompanion)?.name}
                  </span>
                </div>
              )}
              {activePetType && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-500 shrink-0">战宠</span>
                  <span className="text-purple-300 truncate">{activePetType.icon} {activePetType.name}</span>
                </div>
              )}
              {activeFormTitles.length > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-500 shrink-0">阵盘</span>
                  <span className={`truncate ${activeSynergies.length > 0 ? 'text-amber-300' : 'text-zinc-400'}`}>
                    {activeFormTitles.length}座{activeSynergies.length > 0 ? ` · ${activeSynergies.length}连携` : ''}
                  </span>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* CENTER WORKSPACE: NAVIGATION TABS + STREAMLINED SYSTEM VIEWS */}
        <main className={`${
          mobilePane === 'play' ? 'flex' : 'hidden'
        } lg:flex flex-1 flex-col min-w-0 min-h-0 bg-[#05050a]`}>
          {/* Primary Tab Strip (8 equal cols on mobile so no horizontal scroll, flex on desktop) */}
          <nav className="h-11 lg:h-12 shrink-0 border-b border-white/[0.06] bg-[#07070f] px-1 sm:px-4 lg:px-7 grid grid-cols-8 lg:flex items-center lg:gap-1.5">
            {([
              { key: 'cultivate', label: '修炼' },
              { key: 'sect', label: '宗门' },
              { key: 'alchemy', label: '炼丹' },
              { key: 'artifacts', label: '炼器' },
              { key: 'adventure', label: '秘境' },
              { key: 'dao', label: '悟道' },
              { key: 'companions', label: '仙友' },
              { key: 'achievements', label: '功德' },
            ] as const).map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => { playSound('click', isMuted); setActiveTab(tab.key); }}
                  className={`relative h-11 lg:h-12 px-0.5 lg:px-3.5 text-[11px] sm:text-[13px] lg:text-sm font-medium tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center lg:justify-start ${
                    isActive ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <motion.div
                      layoutId="primaryNavUnderline"
                      transition={{ duration: 0.18 }}
                      className="absolute bottom-0 left-2 right-2 lg:left-2.5 lg:right-2.5 h-0.5 bg-[#a88aff] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Tab Body (zero page scroll on mobile; desktop supports overflow-y-auto) */}
          <div className="flex-1 p-3.5 sm:p-5 lg:p-7 overflow-hidden lg:overflow-y-auto min-h-0 flex flex-col">

            {/* 1. CULTIVATE VIEW */}
            {activeTab === 'cultivate' && (
              <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-6">
                {/* Mobile Sub-Screen Selector (replaces vertical scrolling on < lg) */}
                <div className="lg:hidden grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] font-sans">
                  {([
                    { key: 'meditate', label: '打坐破境' },
                    { key: 'affairs', label: '洞府事务' },
                    { key: 'heartMethods', label: `已修心法 (${S.heartMethods.length})` },
                  ] as const).map(sub => (
                    <button
                      key={sub.key}
                      type="button"
                      onClick={() => { playSound('click', isMuted); setCultivateMobileSub(sub.key); }}
                      className={`h-9 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                        cultivateMobileSub === sub.key
                          ? 'bg-[#a88aff]/20 text-[#e4dcff]'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {/* Core Action + Breakthrough Split */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 xl:gap-5 items-stretch">
                  {/* Focus Meditation Trigger */}
                  <div className={`${
                    cultivateMobileSub === 'meditate' ? 'flex' : 'hidden'
                  } lg:flex xl:col-span-5 min-w-0 overflow-hidden p-4 lg:p-6 rounded-2xl border border-white/[0.07] bg-[#0a0a14] flex-col items-center justify-center gap-3 lg:gap-4`}>
                    <button
                      onClick={cmdMeditate}
                      className={`w-32 h-32 lg:w-36 lg:h-36 rounded-full border bg-gradient-to-tr from-[#140c2e] to-[#080614] hover:border-purple-400/65 hover:shadow-[0_0_38px_rgba(168,138,255,0.26)] active:scale-95 transition-all duration-150 flex flex-col items-center justify-center gap-2 cursor-pointer group shrink-0 ${
                        autoMeditateRunning
                          ? 'border-purple-400/70 shadow-[0_0_32px_rgba(168,138,255,0.28)]'
                          : 'border-purple-400/35'
                      }`}
                    >
                      <Flame
                        size={32}
                        className={`text-amber-400 group-hover:scale-110 transition-transform duration-150 ${
                          autoMeditateRunning ? 'scale-105' : ''
                        }`}
                      />
                      <span className="text-sm font-bold tracking-[0.22em] text-[#d6c8ff]">打坐纳灵</span>
                    </button>

                    {/* Auto Meditation Toggle below meditation icon */}
                    <div className="flex flex-col items-center gap-1.5 w-full max-w-[184px] mx-auto min-w-0">
                      {!autoMeditateUnlocked ? (
                        <button
                          type="button"
                          onClick={toggleAutoMeditate}
                          className="w-full h-9 px-3 rounded-xl border border-white/[0.08] bg-white/[0.02] text-zinc-500 hover:text-zinc-300 hover:border-white/[0.14] text-xs font-sans font-medium flex items-center justify-center gap-1.5 overflow-hidden cursor-pointer transition-colors"
                        >
                          <Lock size={13} className="text-zinc-500 shrink-0" />
                          <span className="truncate">自动打坐 · 筑基解锁</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={toggleAutoMeditate}
                          aria-pressed={autoMeditateEnabled}
                          className={`w-full h-9 px-3 rounded-xl border text-xs font-sans font-medium flex items-center justify-center gap-1.5 overflow-hidden cursor-pointer transition-all duration-150 ${
                            autoMeditateRunning
                              ? 'border-purple-400/60 bg-purple-500/20 text-[#e4dcff] hover:bg-purple-500/30 shadow-[0_0_16px_rgba(168,138,255,0.18)]'
                              : autoMeditateEnabled && autoMeditatePauseReason
                              ? 'border-amber-400/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                              : 'border-white/[0.1] bg-white/[0.03] text-zinc-300 hover:border-purple-400/45 hover:text-zinc-100'
                          }`}
                        >
                          {autoMeditateRunning ? (
                            <RefreshCw size={13} className="text-amber-300 animate-spin shrink-0" />
                          ) : autoMeditateEnabled && autoMeditatePauseReason ? (
                            <Pause size={13} className="text-amber-300 shrink-0" />
                          ) : (
                            <RefreshCw size={13} className="text-zinc-400 shrink-0" />
                          )}
                          <span className="truncate">
                            {autoMeditateRunning
                              ? '自动打坐 · 1秒/次'
                              : autoMeditateEnabled && autoMeditatePauseReason
                              ? '自动打坐 · 已暂停'
                              : '自动打坐 · 已关闭'}
                          </span>
                        </button>
                      )}
                      {autoMeditateUnlocked && autoMeditateEnabled && autoMeditatePauseReason && (
                        <span className="text-[11px] text-amber-300/90 font-sans text-center leading-snug">
                          {autoMeditatePauseReason} · 脱离后自动恢复
                        </span>
                      )}
                    </div>

                    <span className="text-xs text-zinc-500 font-sans text-center leading-relaxed max-w-full">
                      Space 快捷打坐 · 修炼效率 +{(calcEff() * 100).toFixed(0)}%
                    </span>

                    {/* Mobile Compact Breakthrough Strip inside Meditate view */}
                    <div className="lg:hidden w-full pt-3 mt-1 border-t border-white/[0.05] space-y-2">
                      <div className="flex items-center justify-between text-xs font-sans tabular-nums">
                        <span className="text-zinc-400">破境进度</span>
                        <span className="text-zinc-200 font-medium">
                          {rNext ? `${rCurrent.name} → ${rNext.name} (${btChancePct.toFixed(1)}%)` : `${rCurrent.name} · 极境圆满`}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#a88aff] to-[#f5d060] rounded-full transition-all duration-300"
                          style={{ width: `${cultProgressPct}%` }}
                        />
                      </div>
                      <button
                        onClick={cmdBreakthrough}
                        className={`w-full h-10 rounded-xl border text-[13px] font-semibold tracking-wider transition-all cursor-pointer flex items-center justify-between px-4 ${
                          canAttemptBreakthrough
                            ? 'border-amber-400/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 shadow-[0_0_16px_rgba(251,191,36,0.18)]'
                            : 'border-purple-500/25 bg-purple-500/10 text-[#c4b0ff] hover:border-purple-400/50'
                        }`}
                      >
                        <span>{canAttemptBreakthrough ? '修为已满 · 立即渡劫破境' : '合掌冲关破境'}</span>
                        <span className="font-sans text-xs tabular-nums">{cultProgressPct.toFixed(0)}%</span>
                      </button>
                    </div>
                  </div>

                  {/* Breakthrough & Quick Affairs */}
                  <div className={`${
                    cultivateMobileSub === 'affairs' ? 'flex' : 'hidden'
                  } lg:flex xl:col-span-7 min-w-0 p-4 lg:p-6 rounded-2xl border border-white/[0.07] bg-[#0a0a14] flex-col justify-between gap-4 lg:gap-5`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-zinc-400 font-sans">破境进度</span>
                        <span className="text-zinc-200 font-sans font-medium tabular-nums">
                          {rNext ? `${rCurrent.name} → ${rNext.name} (${btChancePct.toFixed(1)}%)` : `${rCurrent.name} · 极境圆满`}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-white/[0.05] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#a88aff] to-[#f5d060] rounded-full transition-all duration-300"
                          style={{ width: `${cultProgressPct}%` }}
                        />
                      </div>
                      <button
                        onClick={cmdBreakthrough}
                        className={`w-full h-10 rounded-xl border text-[13px] font-semibold tracking-wider transition-all cursor-pointer flex items-center justify-between px-4 ${
                          canAttemptBreakthrough
                            ? 'border-amber-400/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 shadow-[0_0_16px_rgba(251,191,36,0.18)]'
                            : 'border-purple-500/25 bg-purple-500/10 text-[#c4b0ff] hover:border-purple-400/50'
                        }`}
                      >
                        <span>{canAttemptBreakthrough ? '修为已满 · 立即渡劫破境' : '合掌冲关破境'}</span>
                        <span className="font-sans text-xs tabular-nums">{cultProgressPct.toFixed(0)}%</span>
                      </button>
                    </div>

                    {/* 2x3 Quick Actions */}
                    <div className="grid grid-cols-2 gap-2.5 pt-3.5 border-t border-white/[0.05] font-sans">
                      <button
                        onClick={cmdGatherPrimal}
                        className="h-11 lg:h-10 px-3.5 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:border-emerald-400/40 hover:bg-emerald-500/10 text-[13px] text-emerald-300 flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>寻山采药</span>
                        <ChevronRight size={15} className="opacity-60" />
                      </button>
                      <button
                        onClick={cmdMineStones}
                        className="h-11 lg:h-10 px-3.5 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:border-amber-400/40 hover:bg-amber-500/10 text-[13px] text-amber-300 flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>灵脉开采</span>
                        <ChevronRight size={15} className="opacity-60" />
                      </button>
                      <button
                        onClick={cmdRest}
                        className="h-11 lg:h-10 px-3.5 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:border-cyan-400/40 hover:bg-cyan-500/10 text-[13px] text-cyan-300 flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>吐纳息气</span>
                        <ChevronRight size={15} className="opacity-60" />
                      </button>
                      <button
                        onClick={() => { playSound('click', isMuted); setActiveModal('shop'); }}
                        className="h-11 lg:h-10 px-3.5 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:border-amber-300/40 hover:bg-amber-500/10 text-[13px] text-zinc-200 flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>万宝坊市</span>
                        <ChevronRight size={15} className="opacity-60" />
                      </button>
                      <button
                        onClick={() => setActiveModal('cave')}
                        className={`h-11 lg:h-10 px-3.5 rounded-xl border text-[13px] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap ${
                          S.seclusion?.active
                            ? 'border-purple-400/50 bg-purple-500/10 text-purple-200 hover:border-purple-300'
                            : 'border-white/[0.07] bg-white/[0.02] hover:border-amber-400/40 hover:bg-amber-500/10 text-zinc-200'
                        }`}
                      >
                        <span className="truncate tabular-nums">
                          {S.seclusion?.active
                            ? `闭关中 · ${formatCountdown(S.seclusion.endTime - nowMs)}`
                            : `洞府 · ${caveCurrent.name}`}
                        </span>
                        <ChevronRight size={15} className="opacity-60 shrink-0" />
                      </button>
                      <button
                        onClick={() => setActiveModal('formations')}
                        className={`h-11 lg:h-10 px-3.5 rounded-xl border text-[13px] flex items-center justify-between transition-all cursor-pointer whitespace-nowrap ${
                          activeSynergies.length > 0
                            ? 'border-amber-400/55 bg-amber-500/10 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.18)] hover:border-amber-300'
                            : 'border-white/[0.07] bg-white/[0.02] hover:border-purple-400/40 text-zinc-200'
                        }`}
                        title={activeSynergyNames.length > 0 ? `已激活连携: ${activeSynergyNames.join('、')}` : '打开守护阵盘'}
                      >
                        <span className="truncate">
                          守护阵盘{activeSynergies.length > 0 ? ` · 连携${activeSynergies.length}` : ''}
                        </span>
                        <ChevronRight size={15} className="opacity-60 shrink-0" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Heart Methods */}
                <div className={`${
                  cultivateMobileSub === 'heartMethods' ? 'block' : 'hidden'
                } lg:block pt-2 lg:pt-5 lg:border-t border-white/[0.06]`}>
                  <div className="flex items-center justify-between mb-3.5">
                    <h4 className="text-sm font-semibold text-zinc-300 tracking-wider flex items-center gap-2">
                      <BookOpen size={15} className="text-[#a88aff]" />
                      <span>已铭刻心法</span>
                    </h4>
                    <span className="text-xs text-zinc-500 font-sans tabular-nums">{S.heartMethods.length} 部</span>
                  </div>
                  {S.heartMethods.length === 0 ? (
                    <div className="py-6 px-5 rounded-xl border border-dashed border-white/[0.08] text-center text-[13px] text-zinc-500 font-sans">
                      暂无铭刻心法，可前往万宝坊市购入并在乾坤袋中参悟。
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 lg:gap-3">
                      {S.heartMethods.map(hm => (
                        <div key={hm.id} className="p-3 lg:p-3.5 rounded-xl border border-white/[0.07] bg-[#0a0a14] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-purple-300 truncate">{hm.name}</p>
                            <p className="text-xs text-zinc-500 font-sans truncate mt-0.5">{hm.desc}</p>
                          </div>
                          <button
                            onClick={() => {
                              playSound('click', isMuted);
                              setS(prev => ({
                                ...prev,
                                heartMethods: prev.heartMethods.filter(h => h.id !== hm.id),
                                inv: [...prev.inv, { id: hm.id, qty: 1 }]
                              }));
                              addLog(`剥离【${hm.name}】心法，残印返回乾坤袋。`, 'system');
                            }}
                            className="text-xs text-rose-400 hover:text-rose-300 shrink-0 cursor-pointer font-sans"
                          >
                            卸下
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. SECT VIEW */}
            {activeTab === 'sect' && (
              <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-5">
                {!S.sect ? (
                  <div className="grid grid-cols-2 gap-2.5 lg:gap-4">
                    {SECTS.map(s => (
                      <div key={s.id} className="p-3.5 lg:p-5 border border-white/[0.07] rounded-2xl bg-[#0a0a14] flex flex-col justify-between gap-3 lg:gap-4">
                        <div>
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-sm lg:text-base font-bold" style={{ color: s.color }}>{s.name}</span>
                            <span className="text-[11px] lg:text-xs text-zinc-500 font-sans">需 {REALMS[s.needRealm].name}</span>
                          </div>
                          <p className="text-xs lg:text-[13px] text-zinc-400 mt-1.5 lg:mt-2 font-sans leading-relaxed">{s.desc}</p>
                        </div>
                        <button
                          onClick={() => joinSect(s.id)}
                          className="h-9 lg:h-10 px-3 lg:px-4 rounded-xl border border-white/[0.08] hover:border-emerald-400/40 hover:bg-emerald-500/10 text-xs lg:text-[13px] text-zinc-200 hover:text-emerald-300 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          拜入宗门
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3 lg:space-y-5">
                    {/* Sect Header Bar */}
                    <div className="p-3.5 lg:p-5 border border-white/[0.07] rounded-2xl bg-[#0a0a14] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2.5 lg:gap-4">
                      <div>
                        <h4 className="text-sm lg:text-base font-bold text-[#c4b0ff]">{currentSect?.name}</h4>
                        <p className="text-xs lg:text-[13px] text-zinc-400 font-sans mt-0.5 lg:mt-1 tabular-nums">
                          {['外门弟子', '内门执事', '宗门长老', '隐世宗主'][S.sectRank]} · 贡献 <span className="text-amber-300 font-semibold">{S.sectContribute}</span> · 任务 {S.sectMissions} · 大比 {S.tournamentWins}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 font-sans">
                        <button
                          onClick={promoteSect}
                          className="h-8 lg:h-9 px-3 lg:px-4 rounded-xl border border-amber-400/35 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs lg:text-[13px] cursor-pointer whitespace-nowrap"
                        >
                          {S.sectRank >= 3 ? '已至宗主' : `晋升 (${[400, 1500, 4500][S.sectRank]}贡献)`}
                        </button>
                        <button
                          onClick={leaveSect}
                          className="h-8 lg:h-9 px-3 lg:px-4 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs lg:text-[13px] cursor-pointer whitespace-nowrap"
                        >
                          退出宗门
                        </button>
                      </div>
                    </div>

                    {/* Sect Sub-Tab Strip */}
                    <div className="grid grid-cols-3 lg:inline-flex items-center gap-1 lg:gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] font-sans">
                      {([
                        { key: 'overview', label: '宗门事务' },
                        { key: 'missions', label: '功德悬赏榜' },
                        { key: 'techs', label: '藏经秘术' },
                      ] as const).map(st => (
                        <button
                          key={st.key}
                          onClick={() => { playSound('click', isMuted); setSectSubTab(st.key); }}
                          className={`h-8 lg:h-9 px-2 lg:px-4 rounded-lg text-xs lg:text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                            sectSubTab === st.key ? 'bg-white/10 text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>

                    {/* Sub-Tab 1: Overview Affairs */}
                    {sectSubTab === 'overview' && (
                      <div className="space-y-2.5 lg:space-y-4 font-sans">
                        <div className="grid grid-cols-2 gap-2.5 lg:gap-3.5">
                          <button
                            onClick={claimSectStipend}
                            className="p-3 lg:p-5 border border-white/[0.07] hover:border-amber-400/40 rounded-2xl bg-[#0a0a14] hover:bg-amber-500/5 text-left transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 lg:gap-3"
                          >
                            <div>
                              <div className="text-[13px] lg:text-sm font-bold text-amber-300">领取宗门俸禄</div>
                              <div className="text-[11px] lg:text-xs text-zinc-500 mt-0.5 lg:mt-1 tabular-nums">
                                灵石 +{([160, 400, 950, 2200][S.sectRank] || 160) + S.realm * 25} · 贡献 +{[30, 70, 150, 320][S.sectRank] || 30}
                              </div>
                            </div>
                            <span className={`text-[11px] lg:text-xs shrink-0 tabular-nums ${(S.sectStipendCd || 0) === 0 ? 'text-emerald-400 font-semibold' : 'text-zinc-500'}`}>
                              {(S.sectStipendCd || 0) === 0 ? '可领取' : `${S.sectStipendCd}回合`}
                            </span>
                          </button>

                          <button
                            onClick={doSectTournament}
                            className="p-3 lg:p-5 border border-white/[0.07] hover:border-rose-400/40 rounded-2xl bg-[#0a0a14] hover:bg-rose-500/5 text-left transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 lg:gap-3"
                          >
                            <div>
                              <div className="text-[13px] lg:text-sm font-bold text-rose-300">宗门大比擂台</div>
                              <div className="text-[11px] lg:text-xs text-zinc-500 mt-0.5 lg:mt-1 tabular-nums">
                                胜获 {240 + S.realm * 45 + S.sectRank * 140} 石 · 耗 20 体力
                              </div>
                            </div>
                            <span className={`text-[11px] lg:text-xs shrink-0 tabular-nums ${(S.sectCompetitionCd || 0) === 0 ? 'text-emerald-400 font-semibold' : 'text-zinc-500'}`}>
                              {(S.sectCompetitionCd || 0) === 0 ? '可参战' : `${S.sectCompetitionCd}回合`}
                            </span>
                          </button>

                          <button
                            onClick={doMasterTeach}
                            className="p-3 lg:p-5 border border-white/[0.07] hover:border-purple-400/40 rounded-2xl bg-[#0a0a14] hover:bg-purple-500/5 text-left transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 lg:gap-3"
                          >
                            <div>
                              <div className="text-[13px] lg:text-sm font-bold text-[#c4b0ff]">师尊传道指点</div>
                              <div className="text-[11px] lg:text-xs text-zinc-500 mt-0.5 lg:mt-1">
                                赐海量修为或悟性 · 耗 10 体力
                              </div>
                            </div>
                            <span className={`text-[11px] lg:text-xs shrink-0 tabular-nums ${(S.masterTeachCd || 0) === 0 ? 'text-emerald-400 font-semibold' : 'text-zinc-500'}`}>
                              {(S.masterTeachCd || 0) === 0 ? '可请教' : `${S.masterTeachCd}回合`}
                            </span>
                          </button>

                          <button
                            onClick={() => { playSound('click', isMuted); setActiveModal('sectShop'); }}
                            className="p-3 lg:p-5 border border-white/[0.07] hover:border-emerald-400/40 rounded-2xl bg-[#0a0a14] hover:bg-emerald-500/5 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 lg:gap-3"
                          >
                            <div>
                              <div className="text-[13px] lg:text-sm font-bold text-emerald-300">宗门天库兑换</div>
                              <div className="text-[11px] lg:text-xs text-zinc-500 mt-0.5 lg:mt-1">
                                {SECT_SHOP_ITEMS.length} 种宗门秘藏兑换
                              </div>
                            </div>
                            <ChevronRight size={16} className="text-zinc-500 shrink-0" />
                          </button>
                        </div>

                        {/* Treasury Stone Donation */}
                        <div className="p-3 lg:p-4 border border-white/[0.07] rounded-2xl bg-[#0a0a14] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 lg:gap-3">
                          <div>
                            <div className="text-[13px] lg:text-sm font-semibold text-zinc-200">宝库捐献灵石</div>
                            <div className="text-[11px] lg:text-xs text-zinc-500 mt-0.5 lg:mt-1 tabular-nums">
                              以灵石换贡献晋升 · 累计捐献 {S.sectDonateTotal || 0} 石
                            </div>
                          </div>
                          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => donateSectStones(100)}
                              className="h-9 px-3 rounded-xl border border-purple-400/30 hover:bg-purple-500/15 text-[#c4b0ff] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap tabular-nums"
                            >
                              捐 100 石 (+45)
                            </button>
                            <button
                              onClick={() => donateSectStones(500)}
                              className="h-9 px-3 rounded-xl border border-purple-400/30 hover:bg-purple-500/15 text-[#c4b0ff] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap tabular-nums"
                            >
                              捐 500 石 (+225)
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Sub-Tab 2: Selectable Sect Missions */}
                    {sectSubTab === 'missions' && (() => {
                      const totalMissionPages = Math.ceil(MISSION_TYPES.length / 3);
                      return (
                        <div className="space-y-2.5 font-sans">
                          <div className="grid grid-cols-1 gap-2.5 lg:gap-3">
                            {MISSION_TYPES.map((m, idx) => {
                              const inPage = idx >= sectMissionPage * 3 && idx < (sectMissionPage + 1) * 3;
                              const estStones = Math.floor(m.stoneReward + S.realm * 22 + S.sectRank * 35);
                              const estContrib = Math.floor(m.baseReward + S.realm * 4 + S.sectRank * 8);
                              const estCult = Math.floor(m.cultReward * (1.2 + S.realm * 0.15));
                              return (
                                <div key={m.id} className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border border-white/[0.07] bg-[#0a0a14] rounded-2xl flex-col sm:flex-row sm:items-center justify-between gap-2 lg:gap-3`}>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 text-[13px] lg:text-sm">
                                      <span className="font-bold text-zinc-100">{m.name}</span>
                                      <span className="text-zinc-600">·</span>
                                      <span className="text-xs text-zinc-500 truncate">{m.desc}</span>
                                    </div>
                                    <div className="text-[11px] lg:text-xs text-zinc-400 mt-1 lg:mt-1.5 tabular-nums flex flex-wrap items-center gap-2">
                                      <span className="text-amber-300">灵石 ~{estStones}</span>
                                      <span className="text-zinc-700">·</span>
                                      <span className="text-[#c4b0ff]">贡献 +{estContrib}</span>
                                      <span className="text-zinc-700">·</span>
                                      <span className="text-sky-300">修为 +{estCult}</span>
                                      <span className="text-zinc-700">·</span>
                                      <span className="text-zinc-500">体力 {m.energyCost}</span>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => doSectMission(m)}
                                    className="h-8 lg:h-9 px-3.5 lg:px-4 rounded-xl border border-purple-400/35 hover:border-purple-400 hover:bg-purple-500/15 text-[#d6c8ff] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap shrink-0"
                                  >
                                    领命前往
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                          {totalMissionPages > 1 && (
                            <div className="lg:hidden flex items-center justify-between pt-1 text-xs">
                              <button
                                type="button"
                                disabled={sectMissionPage === 0}
                                onClick={() => setSectMissionPage(p => Math.max(0, p - 1))}
                                className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                              >
                                <ChevronLeft size={14} />
                                <span>上一页</span>
                              </button>
                              <span className="text-zinc-500 tabular-nums">{sectMissionPage + 1} / {totalMissionPages}</span>
                              <button
                                type="button"
                                disabled={sectMissionPage >= totalMissionPages - 1}
                                onClick={() => setSectMissionPage(p => Math.min(totalMissionPages - 1, p + 1))}
                                className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                              >
                                <span>下一页</span>
                                <ChevronRight size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Sub-Tab 3: Sect Secret Techniques */}
                    {sectSubTab === 'techs' && (() => {
                      const sectTechList = SECT_TECHNIQUES.filter(x => x.sect === S.sect || x.sect === 'heal' || x.sect === 'battle');
                      const totalTechPages = Math.ceil(sectTechList.length / 3);
                      return (
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3">
                            {sectTechList.map((tech, idx) => {
                              const inPage = idx >= sectTechPage * 3 && idx < (sectTechPage + 1) * 3;
                              const isActive = S.activeSectTech === tech.id;
                              const learnedList = S.learnedSectTechs || (S.activeSectTech ? [S.activeSectTech] : []);
                              const isLearned = learnedList.includes(tech.id);
                              return (
                                <div key={tech.id} className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3.5 lg:p-4 border rounded-2xl bg-[#0a0a14] justify-between items-center gap-3 ${isActive ? 'border-emerald-500/40' : 'border-white/[0.07]'}`}>
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-zinc-100 truncate">
                                      {tech.name}
                                      <span className="ml-2 text-[11px] font-normal text-zinc-500 font-sans">
                                        {tech.sect === S.sect ? '本宗秘传' : '通用秘术'}
                                      </span>
                                    </p>
                                    <p className="text-xs text-zinc-500 font-sans mt-1 truncate">{tech.desc}</p>
                                  </div>
                                  <button
                                    onClick={() => trainSectTech(tech)}
                                    disabled={isActive}
                                    className={`h-9 px-3.5 rounded-xl text-xs lg:text-[13px] border font-sans transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                      isActive
                                        ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10 cursor-default'
                                        : isLearned
                                          ? 'border-sky-400/35 text-sky-300 hover:bg-sky-500/15'
                                          : 'border-purple-400/30 text-[#c4b0ff] hover:bg-purple-500/15'
                                    }`}
                                  >
                                    {isActive ? '运转中' : isLearned ? '切换运转' : `${tech.cost} 贡献`}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                          {totalTechPages > 1 && (
                            <div className="lg:hidden flex items-center justify-between pt-1 font-sans text-xs">
                              <button
                                type="button"
                                disabled={sectTechPage === 0}
                                onClick={() => setSectTechPage(p => Math.max(0, p - 1))}
                                className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                              >
                                <ChevronLeft size={14} />
                                <span>上一页</span>
                              </button>
                              <span className="text-zinc-500 tabular-nums">{sectTechPage + 1} / {totalTechPages}</span>
                              <button
                                type="button"
                                disabled={sectTechPage >= totalTechPages - 1}
                                onClick={() => setSectTechPage(p => Math.min(totalTechPages - 1, p + 1))}
                                className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                              >
                                <span>下一页</span>
                                <ChevronRight size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}

            {/* 3. ALCHEMY VIEW */}
            {activeTab === 'alchemy' && (() => {
              const totalAlchemyPages = Math.ceil(RECIPES.length / 6);
              return (
                <div className="max-w-5xl w-full mx-auto space-y-3 lg:space-y-5">
                  <div className="p-3.5 lg:p-5 border border-white/[0.07] rounded-2xl bg-[#0a0a14] flex flex-wrap justify-between items-center gap-2.5 lg:gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-cyan-300 tracking-wider">
                        天火玄鼎 · Lv.{S.alchemyLv}
                      </h4>
                      <p className="text-xs text-zinc-400 font-sans mt-0.5 lg:mt-1 tabular-nums">
                        经验 {S.alchemyExp}/{S.alchemyLv * 50} · 丹方 {S.recipes.length}/{RECIPES.length} · 灵草 {countItem('herb')}
                      </p>
                    </div>
                    <button
                      onClick={toggleAlchemyAuto}
                      className={`h-8 lg:h-9 px-3 lg:px-4 rounded-xl border text-xs lg:text-[13px] font-sans transition-colors whitespace-nowrap cursor-pointer ${
                        S.autoAlchemy
                          ? 'border-emerald-400/40 text-emerald-300 bg-emerald-500/10'
                          : 'border-white/[0.08] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {S.autoAlchemy ? '自动炼丹：开启' : '自动炼丹：关闭'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-2 gap-2.5 lg:gap-3.5">
                    {RECIPES.map((rcp, rcpIdx) => {
                      const inPage = rcpIdx >= alchemyPage * 6 && rcpIdx < (alchemyPage + 1) * 6;
                      const learned = S.recipes.includes(rcp.id);
                      const herbCount = countItem('herb');
                      const canCraft = learned && herbCount >= rcp.need;

                      const brewPill = () => {
                        playSound('loot', isMuted);
                        if (herbCount < rcp.need) {
                          addLog('囊空如洗，并无足量灵草支持炼制。', 'danger');
                          return;
                        }
                        let nextInv = [...S.inv];
                        const idx = nextInv.findIndex(x => x.id === 'herb');
                        if (idx !== -1) {
                          nextInv[idx].qty -= rcp.need;
                          if (nextInv[idx].qty <= 0) nextInv = nextInv.filter(x => x.id !== 'herb');
                        }

                        const qualityRoll = Math.random();
                        const formBonus = getFormationBonus();
                        const sectTech = getSectTechBonus();
                        const sectAlchBonus = (S.sect === 'dan' ? 0.12 : 0) + (sectTech.effect === 'alchemy' && sectTech.val ? sectTech.val : 0) + (formBonus.alchemy || 0);
                        const alchBonus = Math.min(3, Math.floor((S.alchemyLv - 1) / 2)) * 0.05 + sectAlchBonus;
                        const roll = qualityRoll - S.luck * 0.005 - alchBonus;

                        const yields = rcp.yield + (S.sect === 'dan' ? 1 : 0) + (Math.random() < S.luck * 0.012 ? 1 : 0);
                        let bonusYield = 0;
                        let qString = '中品';
                        if (roll < 0.04) {
                          bonusYield = 1;
                          qString = '九重仙迹极品';
                          addLog('✦✦ 祥瑞紫光耀九天！炼出万载难逢的【极品】灵丹！✦✦', 'gold');
                        } else if (roll < 0.2) {
                          qString = '上品';
                        }

                        const existing = nextInv.find(x => x.id === rcp.result);
                        if (existing) existing.qty += yields + bonusYield;
                        else nextInv.push({ id: rcp.result, qty: yields + bonusYield });

                        const ext = roll < 0.04 ? 1 : 0;
                        const expAdded = 10 + rcp.need * 5;
                        let nextExp = S.alchemyExp + expAdded;
                        let nextLv = S.alchemyLv;
                        const req = nextLv * 50;
                        if (nextExp >= req && nextLv < 10) {
                          nextExp -= req;
                          nextLv++;
                          addLog(`[功德满载] 丹火境界升华，修习成十方炼丹天师 Lv ${nextLv}！`, 'success');
                        }

                        setS(prev => ({
                          ...prev,
                          inv: nextInv,
                          totalAlchemy: prev.totalAlchemy + 1,
                          alchemyExp: nextExp,
                          alchemyLv: nextLv,
                          extremePills: prev.extremePills + ext
                        }));

                        addLog(`融晶炼火！成功制出【${ITEMS.find(x => x.id === rcp.result)?.name}】×${yields + bonusYield} [品级: ${qString}]。炼气资质经验 +${expAdded}。`, 'success');
                      };

                      return (
                        <div key={rcp.id} className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border rounded-2xl bg-[#0a0a14] flex-col sm:flex-row sm:items-center justify-between gap-2 lg:gap-3 ${learned ? 'border-white/[0.07]' : 'border-dashed border-white/[0.05] opacity-50'}`}>
                          <div className="min-w-0">
                            <span className="text-[13px] lg:text-sm font-bold text-zinc-200 block truncate">{rcp.name}</span>
                            <span className="text-[11px] lg:text-xs text-zinc-500 font-sans mt-0.5 lg:mt-1 block truncate">{rcp.desc}</span>
                          </div>
                          {learned ? (
                            <button
                              onClick={brewPill}
                              className={`h-8 lg:h-9 px-3 lg:px-3.5 rounded-xl text-xs lg:text-[13px] border font-sans transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                canCraft
                                  ? 'border-emerald-400/40 text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20'
                                  : 'border-white/[0.06] text-zinc-500 cursor-not-allowed'
                              }`}
                            >
                              {canCraft ? `炼制 (草×${rcp.need})` : `缺草 (需${rcp.need})`}
                            </button>
                          ) : (
                            <span className="text-xs text-zinc-600 font-sans shrink-0">未解锁</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {totalAlchemyPages > 1 && (
                    <div className="lg:hidden flex items-center justify-between pt-1 font-sans text-xs">
                      <button
                        type="button"
                        disabled={alchemyPage === 0}
                        onClick={() => setAlchemyPage(p => Math.max(0, p - 1))}
                        className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                      >
                        <ChevronLeft size={14} />
                        <span>上一页</span>
                      </button>
                      <span className="text-zinc-500 tabular-nums">{alchemyPage + 1} / {totalAlchemyPages}</span>
                      <button
                        type="button"
                        disabled={alchemyPage >= totalAlchemyPages - 1}
                        onClick={() => setAlchemyPage(p => Math.min(totalAlchemyPages - 1, p + 1))}
                        className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                      >
                        <span>下一页</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* 3.5 ARTIFACTS VIEW (炼器坊) */}
            {activeTab === 'artifacts' && (() => {
              const artifactLv = S.artifactLv || 1;
              const artifactExp = S.artifactExp || 0;
              const ownedBps = S.blueprints || [];
              const totalForgePages = Math.ceil(ARTIFACT_BLUEPRINTS.length / 4);
              const safeForgePage = Math.min(artifactPage, Math.max(0, totalForgePages - 1));
              const oreIds = ['ore_cold_iron', 'stone_up', 'ore_star_silver', 'ore_flame_gold', 'stone_high', 'ore_void_jade'];

              const equippedIds = Object.values(S.equipped || {}).filter((id): id is string => Boolean(id));
              const invEquipIds = S.inv
                .map(i => i.id)
                .filter(id => {
                  if (equippedIds.includes(id)) return false;
                  const def = ITEMS.find(x => x.id === id);
                  return Boolean(def && ['atk', 'def', 'hp', 'eff'].includes(def.effect));
                });
              const gearEntries = [
                ...equippedIds.map(id => ({ id, equipped: true })),
                ...invEquipIds.map(id => ({ id, equipped: false })),
              ];

              const enchantStoneCount = countItem('enchant_stone');
              const enchantCrystalCount = countItem('enchant_crystal');

              return (
                <div className="max-w-5xl w-full mx-auto space-y-3 lg:space-y-4">
                  {/* Header Card */}
                  <div className="p-3.5 lg:p-5 border border-white/[0.07] rounded-2xl bg-[#0a0a14] space-y-3">
                    <div className="flex flex-wrap justify-between items-center gap-2.5">
                      <div>
                        <h4 className="text-sm font-bold text-amber-300 tracking-wider flex items-center gap-2">
                          <Hammer size={15} className="text-amber-400" />
                          <span>离火炼器坊 · Lv.{artifactLv}</span>
                        </h4>
                        <p className="text-xs text-zinc-400 font-sans mt-0.5 lg:mt-1 tabular-nums">
                          经验 {artifactExp}/{artifactLv * 60} · 图谱 {ownedBps.length}/{ARTIFACT_BLUEPRINTS.length} · 已铸 {S.totalForged || 0} 件 · 灵石 {S.stones}
                        </p>
                      </div>
                      <div className="inline-flex p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] font-sans">
                        <button
                          type="button"
                          onClick={() => { playSound('click', isMuted); setArtifactSubTab('forge'); }}
                          className={`h-7 lg:h-8 px-3 lg:px-3.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                            artifactSubTab === 'forge' ? 'bg-amber-500/20 text-amber-200 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          <Hammer size={12} />
                          <span>图谱铸造</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { playSound('click', isMuted); setArtifactSubTab('enchant'); }}
                          className={`h-7 lg:h-8 px-3 lg:px-3.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                            artifactSubTab === 'enchant' ? 'bg-purple-500/20 text-purple-200 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          <Sparkles size={12} />
                          <span>淬炼附魔</span>
                        </button>
                      </div>
                    </div>

                    {/* Material Strip */}
                    {artifactSubTab === 'forge' ? (
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-2 border-t border-white/[0.05] font-sans">
                        {oreIds.map(id => {
                          const def = ITEMS.find(x => x.id === id);
                          const qty = countItem(id);
                          return (
                            <div key={id} className="px-2 py-1.5 rounded-lg bg-white/[0.025] border border-white/[0.05] flex items-center justify-between gap-1 text-[11px]">
                              <span className={`truncate ${qty > 0 ? 'text-orange-200' : 'text-zinc-500'}`}>{def?.name || id}</span>
                              <span className={`tabular-nums shrink-0 ${qty > 0 ? 'text-amber-300 font-medium' : 'text-zinc-600'}`}>{qty}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-2 border-t border-white/[0.05] font-sans">
                        {[
                          { id: 'stone_up', label: '玄铁精粹' },
                          { id: 'stone_high', label: '天外陨铁' },
                          { id: 'enchant_stone', label: '附魔石' },
                          { id: 'enchant_crystal', label: '附魔水晶' },
                        ].map(m => {
                          const qty = countItem(m.id);
                          return (
                            <div key={m.id} className="px-2.5 py-1.5 rounded-lg bg-white/[0.025] border border-white/[0.05] flex items-center justify-between text-[11px]">
                              <span className={qty > 0 ? 'text-zinc-300' : 'text-zinc-500'}>{m.label}</span>
                              <span className={`tabular-nums font-medium ${qty > 0 ? 'text-purple-300' : 'text-zinc-600'}`}>{qty}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* FORGE SUB-TAB */}
                  {artifactSubTab === 'forge' && (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3.5">
                        {ARTIFACT_BLUEPRINTS.map((bp, bpIdx) => {
                          const inPage = bpIdx >= safeForgePage * 4 && bpIdx < (safeForgePage + 1) * 4;
                          const learned = ownedBps.includes(bp.id);
                          const lvOk = artifactLv >= bp.minLevel;
                          const resultItem = ITEMS.find(x => x.id === bp.result);
                          const hasAllMats = bp.materials.every(m => countItem(m.id) >= m.qty);
                          const canForge = learned && lvOk && hasAllMats && S.stones >= bp.stoneCost;
                          const isWeapon = bp.slot === 'weapon';

                          return (
                            <div
                              key={bp.id}
                              className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border rounded-2xl bg-[#0a0a14] flex-col justify-between gap-2.5 ${
                                learned ? 'border-white/[0.07]' : 'border-dashed border-white/[0.05] opacity-55'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    {isWeapon ? <Sword size={13} className="text-rose-400 shrink-0" /> : <Shield size={13} className="text-teal-400 shrink-0" />}
                                    <span className="text-[13px] lg:text-sm font-bold text-zinc-100 truncate">
                                      {resultItem?.name || bp.name}
                                    </span>
                                    <span className="text-[11px] text-zinc-500 font-sans shrink-0">
                                      · {isWeapon ? '武器' : '护甲'}
                                    </span>
                                  </div>
                                  <p className="text-[11px] lg:text-xs text-amber-300/90 font-sans mt-1">
                                    {resultItem?.desc} · 需炼器 Lv.{bp.minLevel}
                                  </p>
                                </div>
                                {learned ? (
                                  <button
                                    type="button"
                                    onClick={() => craftArtifact(bp)}
                                    className={`h-8 lg:h-9 px-3 lg:px-3.5 rounded-xl text-xs lg:text-[13px] border font-sans transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                      canForge
                                        ? 'border-amber-400/50 text-amber-200 bg-amber-500/15 hover:bg-amber-500/25'
                                        : 'border-white/[0.06] text-zinc-500 hover:border-white/[0.12]'
                                    }`}
                                  >
                                    {!lvOk ? `需Lv.${bp.minLevel}` : '铸造'}
                                  </button>
                                ) : (
                                  <span className="text-xs text-zinc-600 font-sans shrink-0 flex items-center gap-1">
                                    <Lock size={11} />
                                    <span>未解锁</span>
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2 border-t border-white/[0.05] text-[11px] font-sans">
                                {bp.materials.map(m => {
                                  const mDef = ITEMS.find(x => x.id === m.id);
                                  const owned = countItem(m.id);
                                  const ok = owned >= m.qty;
                                  return (
                                    <span key={m.id} className={`tabular-nums ${ok ? 'text-emerald-300/90' : 'text-zinc-500'}`}>
                                      {mDef?.name || m.id} {owned}/{m.qty}
                                    </span>
                                  );
                                })}
                                <span className={`tabular-nums ml-auto ${S.stones >= bp.stoneCost ? 'text-amber-300/90' : 'text-rose-400/80'}`}>
                                  {bp.stoneCost} 灵石
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {totalForgePages > 1 && (
                        <div className="lg:hidden flex items-center justify-between pt-1 font-sans text-xs">
                          <button
                            type="button"
                            disabled={safeForgePage === 0}
                            onClick={() => setArtifactPage(p => Math.max(0, p - 1))}
                            className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                          >
                            <ChevronLeft size={14} />
                            <span>上一页</span>
                          </button>
                          <span className="text-zinc-500 tabular-nums">{safeForgePage + 1} / {totalForgePages}</span>
                          <button
                            type="button"
                            disabled={safeForgePage >= totalForgePages - 1}
                            onClick={() => setArtifactPage(p => Math.min(totalForgePages - 1, p + 1))}
                            className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                          >
                            <span>下一页</span>
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      )}
                    </>
                  )}

                  {/* ENCHANT & ENHANCE SUB-TAB */}
                  {artifactSubTab === 'enchant' && (
                    <div className="space-y-2.5 lg:space-y-3 overflow-y-auto max-h-[60vh] lg:max-h-none pr-0.5">
                      {gearEntries.length === 0 ? (
                        <div className="p-8 border border-dashed border-white/[0.08] rounded-2xl bg-[#0a0a14] text-center space-y-1.5">
                          <p className="text-sm text-zinc-400">暂无可淬炼的武器或护甲</p>
                          <p className="text-xs text-zinc-600 font-sans">可前往【图谱铸造】锻造兵甲，或在万宝坊市、秘境中获取装备。</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3.5">
                          {gearEntries.map(({ id, equipped }) => {
                            const itemDef = ITEMS.find(x => x.id === id);
                            if (!itemDef) return null;
                            const lv = S.equipLv[id] || 0;
                            const ench = S.enchantSlots[id];
                            const statMult = itemDef.effect === 'eff' ? 1 + lv * 0.2 : 1 + lv * 0.3;
                            const scaledVal = itemDef.effect === 'eff'
                              ? `+${Math.round(itemDef.val * statMult * 100)}%`
                              : `+${Math.floor(itemDef.val * statMult)}`;
                            const statLabel = itemDef.effect === 'atk' ? '攻击' : itemDef.effect === 'def' ? '防御' : itemDef.effect === 'hp' ? '生命' : '修炼';
                            const meta = getItemDisplayMeta(itemDef);

                            const upMatId = lv < 5 ? 'stone_up' : 'stone_high';
                            const upMatName = lv < 5 ? '玄铁' : '陨铁';
                            const upMatQty = lv < 5 ? 1 + Math.floor(lv / 2) : 1 + Math.floor((lv - 5) / 2);
                            const upStoneCost = (lv + 1) * (lv < 5 ? 120 : 280);
                            const canUpgrade = lv < 10 && countItem(upMatId) >= upMatQty && S.stones >= upStoneCost;

                            const canStoneEnch = enchantStoneCount > 0 && S.stones >= 150;
                            const canCrystalEnch = enchantCrystalCount > 0 && S.stones >= 400;

                            return (
                              <div key={id} className="p-3.5 lg:p-4 border border-white/[0.07] rounded-2xl bg-[#0a0a14] flex flex-col gap-3">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className={`text-[13px] lg:text-sm font-bold ${meta.color}`}>{itemDef.name}</span>
                                      {lv > 0 && <span className="text-xs text-sky-300 font-sans tabular-nums">+{lv}</span>}
                                      <span className={`text-[11px] font-sans ${equipped ? 'text-amber-300' : 'text-zinc-500'}`}>
                                        · {equipped ? '已装备' : '储物袋'}
                                      </span>
                                    </div>
                                    <div className="text-xs text-zinc-400 font-sans mt-1 flex items-center gap-2 flex-wrap tabular-nums">
                                      <span>{statLabel} {scaledVal}</span>
                                      {ench && (
                                        <span className="text-purple-300">· 铭纹 [{ench.type} +{ench.bonus}]</span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div className="grid grid-cols-3 gap-1.5 font-sans">
                                  <button
                                    type="button"
                                    onClick={() => upgradeEquipment(id)}
                                    disabled={lv >= 10}
                                    className={`h-8 px-2 rounded-lg text-[11px] border transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                                      lv >= 10
                                        ? 'border-white/[0.05] text-zinc-600 cursor-not-allowed'
                                        : canUpgrade
                                          ? 'border-sky-400/45 text-sky-200 bg-sky-500/10 hover:bg-sky-500/20'
                                          : 'border-white/[0.07] text-zinc-500 hover:border-white/[0.15]'
                                    }`}
                                    title={lv >= 10 ? '已达最高强化等级' : `消耗${upMatName}×${upMatQty} + ${upStoneCost}灵石`}
                                  >
                                    {lv >= 10 ? '已满阶' : `强化(${upMatName}${upMatQty})`}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => triggerEnchantment(id, 'enchant_stone')}
                                    className={`h-8 px-2 rounded-lg text-[11px] border transition-colors whitespace-nowrap cursor-pointer ${
                                      canStoneEnch
                                        ? 'border-purple-400/40 text-purple-200 bg-purple-500/10 hover:bg-purple-500/20'
                                        : 'border-white/[0.07] text-zinc-500 hover:border-white/[0.15]'
                                    }`}
                                    title="消耗附魔石×1 + 150灵石（随机 +4~15）"
                                  >
                                    附魔石(150)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => triggerEnchantment(id, 'enchant_crystal')}
                                    className={`h-8 px-2 rounded-lg text-[11px] border transition-colors whitespace-nowrap cursor-pointer ${
                                      canCrystalEnch
                                        ? 'border-amber-400/45 text-amber-200 bg-amber-500/10 hover:bg-amber-500/20'
                                        : 'border-white/[0.07] text-zinc-500 hover:border-white/[0.15]'
                                    }`}
                                    title="消耗附魔水晶×1 + 400灵石（随机 +10~34）"
                                  >
                                    水晶(400)
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* 4. ADVENTURE VIEW */}
            {activeTab === 'adventure' && (
              <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-5">
                {S.curZone !== -1 && (
                  <div className="p-3.5 lg:p-5 border border-amber-400/40 bg-amber-500/[0.04] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 lg:gap-4">
                    <div>
                      <div className="text-sm font-bold text-amber-300">
                        正在探索 · {ZONES[S.curZone].name}
                      </div>
                      <div className="text-xs text-zinc-400 font-sans mt-0.5 lg:mt-1 tabular-nums">
                        第 {S.zoneFloor + 1} / {ZONES[S.curZone].floors} 层 · 每次消耗 15 神识体力
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 font-sans shrink-0">
                      <button
                        onClick={cmdAdventure}
                        className="h-9 lg:h-10 px-4 lg:px-5 rounded-xl border border-amber-400/60 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-xs lg:text-[13px] font-semibold cursor-pointer whitespace-nowrap"
                      >
                        深入探索
                      </button>
                      <button
                        onClick={() => {
                          playSound('click', isMuted);
                          setS(prev => ({ ...prev, curZone: -1, zoneFloor: 0 }));
                          addLog('撤回法旨，返回本源仙洞。', 'system');
                        }}
                        className="h-9 lg:h-10 px-3.5 lg:px-4 rounded-xl border border-white/[0.08] hover:border-rose-400/40 text-zinc-400 hover:text-rose-300 text-xs lg:text-[13px] cursor-pointer whitespace-nowrap"
                      >
                        撤离
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-3.5">
                  {ZONES.map((z, idx) => {
                    const unlocked = S.realm >= z.minRealm;
                    const active = S.curZone === idx;
                    return (
                      <button
                        key={z.name}
                        disabled={!unlocked}
                        onClick={() => {
                          if (!unlocked) return;
                          playSound('click', isMuted);
                          setS(prev => ({ ...prev, curZone: idx, zoneFloor: 0 }));
                          addLog(`跨入古秘境【${z.name}】！`, 'info');
                        }}
                        className={`p-3.5 lg:p-5 border rounded-2xl text-left flex items-center justify-between gap-3 transition-colors ${
                          unlocked
                            ? active
                              ? 'border-amber-400/50 bg-amber-500/[0.06] text-amber-200 cursor-pointer'
                              : 'border-white/[0.07] bg-[#0a0a14] hover:border-white/20 text-zinc-200 cursor-pointer'
                            : 'border-dashed border-white/[0.05] opacity-40 text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold">{z.name}</p>
                          <p className="text-xs text-zinc-500 font-sans mt-0.5 lg:mt-1 truncate">{z.desc}</p>
                        </div>
                        <span className="text-xs font-sans shrink-0 tabular-nums">
                          {unlocked ? (active ? '探索中' : `${z.floors}层 · 进入`) : `需 ${REALMS[z.minRealm].name}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. DAO HEART VIEW */}
            {activeTab === 'dao' && (() => {
              const spiritPageSize = 4;
              const totalSpiritPages = Math.max(1, Math.ceil(S.spiritItems.length / spiritPageSize));
              const safeSpiritPage = Math.min(spiritPage, totalSpiritPages - 1);
              return (
                <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-6">
                  {/* Mobile Sub-Screen Selector */}
                  <div className="lg:hidden grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] font-sans">
                    {([
                      { key: 'heart', label: '道心凝练' },
                      { key: 'spirit', label: `天地灵宝 (${S.spiritItems.length})` },
                    ] as const).map(sub => (
                      <button
                        key={sub.key}
                        type="button"
                        onClick={() => { playSound('click', isMuted); setDaoMobileSub(sub.key); }}
                        className={`h-9 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          daoMobileSub === sub.key
                            ? 'bg-pink-500/20 text-pink-200'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>

                  {/* Dao Heart Section */}
                  <div className={`${daoMobileSub === 'heart' ? 'block' : 'hidden'} lg:block space-y-3 lg:space-y-4`}>
                    <div className="p-3.5 lg:p-5 border border-white/[0.07] rounded-2xl bg-[#0a0a14] flex flex-wrap justify-between items-center gap-2.5 lg:gap-3">
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-pink-300 tracking-wider">道心凝练</h4>
                        <p className="text-xs text-zinc-400 font-sans mt-0.5 lg:mt-1 tabular-nums">
                          悟道感悟 {S.daoComprehend} · 当前道心：{S.daoHeart ? DAO_HEART.find(x => x.id === S.daoHeart)?.name : '未定心'}
                        </p>
                      </div>
                      {!S.daoHeart && (
                        <button
                          onClick={cmdDaoMeditate}
                          className="h-8 lg:h-9 px-3.5 lg:px-4 rounded-xl border border-pink-400/35 bg-pink-500/10 hover:bg-pink-500/20 text-pink-200 text-xs lg:text-[13px] font-sans cursor-pointer whitespace-nowrap"
                        >
                          静坐悟道
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 lg:gap-3">
                      {DAO_HEART.map(dh => {
                        const active = S.daoHeart === dh.id;
                        return (
                          <button
                            key={dh.id}
                            disabled={Boolean(S.daoHeart)}
                            onClick={() => { if (!S.daoHeart) lockDaoHeart(dh.id); }}
                            className={`p-3 lg:p-4 border rounded-2xl text-left transition-colors ${
                              active
                                ? 'border-amber-400/60 bg-amber-500/10 text-amber-200'
                                : S.daoHeart
                                  ? 'border-white/[0.04] opacity-40 text-zinc-500 cursor-not-allowed'
                                  : 'border-white/[0.07] bg-[#0a0a14] hover:border-pink-400/40 text-zinc-200 cursor-pointer'
                            }`}
                          >
                            <div className="flex justify-between items-center gap-1">
                              <span className="text-[13px] lg:text-sm font-bold truncate">{dh.name}</span>
                              {active && <span className="text-[11px] lg:text-xs text-amber-300 font-sans shrink-0">已定</span>}
                            </div>
                            <p className="text-[11px] lg:text-xs text-zinc-500 font-sans mt-1 lg:mt-1.5 leading-snug lg:leading-relaxed line-clamp-2 lg:line-clamp-none">{dh.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Spirit Items Section */}
                  <div className={`${daoMobileSub === 'spirit' ? 'block' : 'hidden'} lg:block lg:pt-4 lg:border-t lg:border-white/[0.06] space-y-3 lg:space-y-3.5`}>
                    <div className="flex justify-between items-center gap-2">
                      <h4 className="text-sm font-semibold text-emerald-300 tracking-wider">天地灵宝</h4>
                      <button
                        onClick={harvestSpiritDew}
                        className="h-9 px-3.5 lg:px-4 rounded-xl border border-emerald-400/35 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 text-xs lg:text-[13px] font-sans cursor-pointer whitespace-nowrap"
                      >
                        十里寻露 (15 体力)
                      </button>
                    </div>

                    {S.spiritItems.length === 0 ? (
                      <div className="py-5 px-5 rounded-2xl border border-dashed border-white/[0.08] text-center text-[13px] text-zinc-500 font-sans">
                        暂无天材地宝，点击“十里寻露”外出搜寻。
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3">
                          {S.spiritItems.map((si, idx) => {
                            const itemDef = SPIRIT_ITEMS.find(x => x.id === si.id);
                            if (!itemDef) return null;
                            const inMobileSpiritPage = idx >= safeSpiritPage * spiritPageSize && idx < (safeSpiritPage + 1) * spiritPageSize;
                            return (
                              <div key={idx} className={`${inMobileSpiritPage ? 'flex' : 'hidden lg:flex'} p-3.5 lg:p-4 border border-white/[0.07] rounded-2xl bg-[#0a0a14] justify-between items-center gap-3`}>
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-zinc-200 truncate">{itemDef.name} ×{si.qty}</p>
                                  <p className="text-xs text-zinc-500 font-sans truncate mt-0.5">{itemDef.desc}</p>
                                </div>
                                <button
                                  onClick={() => refineSpiritItem(si.id, idx)}
                                  className="h-9 px-3.5 rounded-xl border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/10 text-xs lg:text-[13px] font-sans shrink-0 cursor-pointer whitespace-nowrap"
                                >
                                  炼化
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        {totalSpiritPages > 1 && (
                          <div className="lg:hidden flex items-center justify-between pt-1 font-sans text-xs">
                            <button
                              type="button"
                              disabled={safeSpiritPage === 0}
                              onClick={() => setSpiritPage(p => Math.max(0, p - 1))}
                              className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                            >
                              <ChevronLeft size={14} />
                              <span>上一页</span>
                            </button>
                            <span className="text-zinc-500 tabular-nums">{safeSpiritPage + 1} / {totalSpiritPages}</span>
                            <button
                              type="button"
                              disabled={safeSpiritPage >= totalSpiritPages - 1}
                              onClick={() => setSpiritPage(p => Math.min(totalSpiritPages - 1, p + 1))}
                              className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                            >
                              <span>下一页</span>
                              <ChevronRight size={14} />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* 6. ACHIEVEMENTS VIEW */}
            {activeTab === 'achievements' && (() => {
              const achievePageSize = 5;
              const totalAchievePages = Math.max(1, Math.ceil(ACHIEVEMENTS.length / achievePageSize));
              const safeAchievePage = Math.min(achievePage, totalAchievePages - 1);
              return (
                <div className="max-w-5xl w-full mx-auto space-y-3 lg:space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3">
                    {ACHIEVEMENTS.map((ach, idx) => {
                      let done = S.achieved.includes(ach.id);
                      if (!done) {
                        if (ach.id === 'first_break' && S.realm >= 1) done = true;
                        if (ach.id === 'foundation' && S.realm >= 6) done = true;
                        if (ach.id === 'golden' && S.realm >= 10) done = true;
                        if (ach.id === 'battle_10' && S.battleWins >= 10) done = true;
                        if (ach.id === 'battle_50' && S.battleWins >= 50) done = true;
                        if (ach.id === 'rich' && S.stones >= 3000) done = true;
                        if (ach.id === 'sect_join' && S.sect !== null) done = true;
                        if (ach.id === 'sect_rank' && S.sectRank >= 2) done = true;
                        if (ach.id === 'alchemy_10' && S.totalAlchemy >= 10) done = true;
                        if (ach.id === 'alchemy_50' && S.totalAlchemy >= 50) done = true;
                        if (ach.id === 'artifact_5' && (S.totalForged || 0) >= 5) done = true;
                        if (ach.id === 'artifact_20' && (S.totalForged || 0) >= 20) done = true;
                        if (ach.id === 'zone_master' && S.zonesCleared >= 4) done = true;
                        if (ach.id === 'explorer' && S.zonesCleared >= 1) done = true;
                        if (ach.id === 'dao_init' && S.daoComprehend >= 3) done = true;
                        if (ach.id === 'seclude_10' && S.totalSeclude >= 10) done = true;
                        if (ach.id === 'legendary' && S.realm >= 16) done = true;
                        if (ach.id === 'immortal' && S.realm >= 21) done = true;
                      }
                      const inMobilePage = idx >= safeAchievePage * achievePageSize && idx < (safeAchievePage + 1) * achievePageSize;

                      return (
                        <div key={ach.id} className={`${inMobilePage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border rounded-2xl items-center justify-between gap-3 ${
                          done
                            ? 'border-amber-400/35 bg-amber-500/[0.04] text-amber-100'
                            : 'border-white/[0.05] opacity-45 text-zinc-500'
                        }`}>
                          <div className="flex items-center gap-3 lg:gap-3.5 min-w-0">
                            <span className="text-lg lg:text-xl shrink-0">{ach.icon}</span>
                            <div className="min-w-0">
                              <p className="text-[13px] lg:text-sm font-bold truncate">{ach.name}</p>
                              <p className="text-[11px] lg:text-xs font-sans mt-0.5 truncate">{ach.desc}</p>
                            </div>
                          </div>
                          <span className="text-xs font-sans shrink-0">
                            {done ? '已达成' : '未解锁'}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {totalAchievePages > 1 && (
                    <div className="lg:hidden flex items-center justify-between pt-1 font-sans text-xs">
                      <button
                        type="button"
                        disabled={safeAchievePage === 0}
                        onClick={() => setAchievePage(p => Math.max(0, p - 1))}
                        className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                      >
                        <ChevronLeft size={14} />
                        <span>上一页</span>
                      </button>
                      <span className="text-zinc-500 tabular-nums">{safeAchievePage + 1} / {totalAchievePages}</span>
                      <button
                        type="button"
                        disabled={safeAchievePage >= totalAchievePages - 1}
                        onClick={() => setAchievePage(p => Math.min(totalAchievePages - 1, p + 1))}
                        className="h-8 px-3 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 disabled:opacity-35 cursor-pointer flex items-center gap-1"
                      >
                        <span>下一页</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* 7. COMPANIONS & PETS VIEW */}
            {activeTab === 'companions' && (() => {
              const relList = S.relations || DEFAULT_RELATIONS;
              const safeCompIdx = Math.min(companionMobileIdx, Math.max(0, relList.length - 1));
              const safePetIdx = Math.min(petMobileIdx, Math.max(0, PET_TYPES.length - 1));
              return (
                <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-5">
                  {/* Segmented Sub-Tab Control */}
                  <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] font-sans">
                    <button
                      onClick={() => { playSound('click', isMuted); setCompanionSubTab('relations'); }}
                      className={`h-8 lg:h-9 px-3.5 lg:px-4 rounded-lg text-xs lg:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        companionSubTab === 'relations'
                          ? 'bg-[#a88aff]/20 text-[#d6c8ff]'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      八荒仙友
                    </button>
                    <button
                      onClick={() => { playSound('click', isMuted); setCompanionSubTab('pets'); }}
                      className={`h-8 lg:h-9 px-3.5 lg:px-4 rounded-lg text-xs lg:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                        companionSubTab === 'pets'
                          ? 'bg-purple-500/20 text-purple-200'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Feather size={14} />
                      <span>御兽灵宠</span>
                    </button>
                  </div>

                  {companionSubTab === 'relations' ? (
                    <div className="space-y-3 lg:space-y-3.5">
                      {/* Mobile Companion Selector Strip */}
                      <div className="lg:hidden grid grid-cols-4 gap-1.5 font-sans">
                        {relList.map((comp, idx) => {
                          const selected = idx === safeCompIdx;
                          const isAcc = S.activeCompanion === comp.id;
                          return (
                            <button
                              key={comp.id}
                              type="button"
                              onClick={() => { playSound('click', isMuted); setCompanionMobileIdx(idx); }}
                              className={`h-9 px-1.5 rounded-xl border text-xs font-medium truncate cursor-pointer flex items-center justify-center gap-1 ${
                                selected
                                  ? 'border-[#a88aff]/60 bg-[#a88aff]/15 text-[#e4dcff]'
                                  : isAcc
                                    ? 'border-amber-400/35 bg-amber-500/[0.05] text-amber-200'
                                    : 'border-white/[0.07] bg-white/[0.02] text-zinc-400'
                              }`}
                            >
                              <span>{comp.avatar}</span>
                              <span className="truncate">{comp.name.slice(0, 3)}</span>
                            </button>
                          );
                        })}
                      </div>

                      {relList.map((comp, idx) => {
                        const isAccompanying = S.activeCompanion === comp.id;
                        const visibleOnMobile = idx === safeCompIdx;
                        return (
                          <div key={comp.id} className={`${visibleOnMobile ? 'flex' : 'hidden lg:flex'} p-4 lg:p-5 border rounded-2xl flex-col md:flex-row gap-3.5 lg:gap-4 justify-between ${
                            isAccompanying
                              ? 'border-amber-400/45 bg-amber-500/[0.04]'
                              : 'border-white/[0.07] bg-[#0a0a14]'
                          }`}>
                            <div className="flex gap-3.5 lg:gap-4 items-start flex-1 min-w-0">
                              <div className={`w-12 h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center text-xl lg:text-2xl border shrink-0 ${
                                isAccompanying ? 'bg-amber-500/15 border-amber-400/60' : 'bg-white/[0.03] border-white/[0.08]'
                              }`}>
                                {comp.avatar}
                              </div>
                              <div className="space-y-1.5 lg:space-y-2 flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="text-sm font-bold text-zinc-100">{comp.name}</h4>
                                  <span className="text-xs text-zinc-500 font-sans">· {comp.type} · 偏好 {comp.likes}</span>
                                </div>
                                <p className="text-xs text-zinc-400 font-sans leading-relaxed line-clamp-2 lg:line-clamp-none">{comp.desc}</p>
                                <div className="text-xs text-[#c4b0ff] font-sans">羁绊：{comp.bonusDesc}</div>
                                <div className="flex items-center gap-2.5 pt-0.5 lg:pt-1 max-w-sm font-sans">
                                  <div className="flex-1 h-2 bg-white/[0.05] rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-[#a88aff] rounded-full transition-all duration-300"
                                      style={{ width: `${Math.min(100, (comp.favor / 120) * 100)}%` }}
                                    />
                                  </div>
                                  <span className="text-xs text-zinc-400 tabular-nums">{comp.favor}/120</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col gap-2 lg:gap-2.5 shrink-0 md:w-48 font-sans">
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => chatWithCompanion(comp.id)}
                                  className="h-9 px-3 rounded-xl border border-white/[0.08] hover:border-purple-400/40 text-zinc-200 text-[13px] cursor-pointer whitespace-nowrap"
                                >
                                  论道
                                </button>
                                <button
                                  onClick={() => toggleCompanion(comp.id)}
                                  className={`h-9 px-3 rounded-xl border text-[13px] cursor-pointer whitespace-nowrap ${
                                    isAccompanying
                                      ? 'border-amber-400/50 text-amber-200 bg-amber-500/10'
                                      : 'border-white/[0.08] hover:border-amber-400/40 text-zinc-200'
                                  }`}
                                >
                                  {isAccompanying ? '辞别' : '随行'}
                                </button>
                              </div>
                              {S.inv.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 max-h-16 lg:max-h-20 overflow-y-auto">
                                  {S.inv.map(item => {
                                    const d = ITEMS.find(x => x.id === item.id);
                                    if (!d) return null;
                                    return (
                                      <button
                                        key={item.id}
                                        onClick={() => giftToCompanion(comp.id, item.id)}
                                        className="px-2 py-1 border border-white/[0.07] hover:border-[#a88aff]/60 rounded-lg text-[11px] text-zinc-300 cursor-pointer whitespace-nowrap"
                                        title={`赠送 ${d.name}`}
                                      >
                                        赠 {d.name.substring(0, 3)}({item.qty})
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-3 lg:space-y-4">
                      {/* Active Pet Summary */}
                      <div className="p-3 lg:p-5 border border-white/[0.07] bg-[#0a0a14] rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 lg:gap-3">
                        <div className="flex items-center gap-3 lg:gap-3.5">
                          <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center text-xl lg:text-2xl border shrink-0 ${
                            activePetType ? 'bg-purple-500/15 border-purple-400/60' : 'bg-white/[0.03] border-white/[0.08] text-zinc-500'
                          }`}>
                            {activePetType ? activePetType.icon : '☁️'}
                          </div>
                          <div>
                            <div className="text-[13px] lg:text-sm font-bold text-purple-200">
                              {activePetType ? `出战灵宠 · ${activePetType.name}` : '未派遣出战灵宠'}
                            </div>
                            <div className="text-[11px] lg:text-xs text-zinc-400 font-sans mt-0.5 lg:mt-1 truncate">
                              {activePetType ? activePetType.desc : '契约并出战灵宠后可获得属性增益'}
                            </div>
                          </div>
                        </div>
                        <div className="text-[11px] lg:text-xs text-zinc-400 font-sans tabular-nums shrink-0">
                          灵兽丹 ×{countItem('pet_food')} · 天灵丹 ×{countItem('pet_food_adv')} · 神兽仙粮 ×{countItem('pet_food_myth')}
                        </div>
                      </div>

                      {/* Mobile 6-Pet Selector Grid */}
                      <div className="lg:hidden grid grid-cols-3 gap-1.5 font-sans">
                        {PET_TYPES.map((pt, idx) => {
                          const selected = idx === safePetIdx;
                          const isActive = S.activePet === pt.id;
                          return (
                            <button
                              key={pt.id}
                              type="button"
                              onClick={() => { playSound('click', isMuted); setPetMobileIdx(idx); }}
                              className={`h-9 px-2 rounded-xl border text-xs font-medium truncate cursor-pointer flex items-center justify-center gap-1 ${
                                selected
                                  ? 'border-purple-400/60 bg-purple-500/15 text-purple-100'
                                  : isActive
                                    ? 'border-amber-400/40 bg-amber-500/[0.05] text-amber-200'
                                    : 'border-white/[0.07] bg-white/[0.02] text-zinc-400'
                              }`}
                            >
                              <span>{pt.icon}</span>
                              <span className="truncate">{pt.name}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Pet Cards Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {PET_TYPES.map((pt, idx) => {
                          const owned = S.pets?.find(p => p.id === pt.id);
                          const isActive = S.activePet === pt.id;
                          const totalPetFood = countItem('pet_food') + countItem('pet_food_adv') + countItem('pet_food_myth');
                          const hasFood = totalPetFood > 0;
                          const currentLv = owned ? owned.lv : 1;
                          const maxExp = currentLv * 60;
                          const lvMult = 1 + (currentLv - 1) * 0.12;
                          const currentBonusPercent = (pt.val * lvMult * 100).toFixed(0);
                          const visibleOnMobile = idx === safePetIdx;

                          return (
                            <div
                              key={pt.id}
                              className={`${visibleOnMobile ? 'flex' : 'hidden lg:flex'} p-4 lg:p-5 border rounded-2xl flex-col justify-between gap-3 lg:gap-3.5 ${
                                isActive
                                  ? 'border-purple-400/50 bg-purple-500/[0.05]'
                                  : 'border-white/[0.07] bg-[#0a0a14]'
                              }`}
                            >
                              <div className="flex items-center gap-3.5">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl border shrink-0 ${
                                  isActive ? 'bg-purple-500/15 border-purple-400' : owned ? 'bg-white/[0.03] border-white/15' : 'bg-white/[0.02] border-white/[0.05] opacity-45 grayscale'
                                }`}>
                                  {pt.icon}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-zinc-100">{pt.name}</span>
                                    {owned && <span className="text-xs text-zinc-400 font-sans tabular-nums">Lv.{owned.lv}</span>}
                                    {isActive && <span className="text-[11px] text-purple-300 font-sans">· 出战中</span>}
                                  </div>
                                  <p className="text-xs text-zinc-400 font-sans mt-1 truncate">
                                    {pt.bonus === 'atkPct' ? `太初攻击 +${currentBonusPercent}%` :
                                     pt.bonus === 'defPct' ? `九玄防御 +${currentBonusPercent}%` :
                                     pt.bonus === 'spRegen' ? `灵力恢复 +${currentBonusPercent}%` :
                                     pt.bonus === 'dodge' ? `闪避概率 +${currentBonusPercent}%` :
                                     pt.bonus === 'fireDmgPet' ? `火元伤害 +${currentBonusPercent}%` :
                                     `全维属性 +${currentBonusPercent}%`}
                                  </p>
                                </div>
                              </div>

                              {owned && (
                                <div className="space-y-1.5 font-sans">
                                  <div className="flex justify-between text-[11px] text-zinc-500 tabular-nums">
                                    <span>修灵 {owned.exp}/{maxExp}</span>
                                    <span>羁绊 {owned.affinity || 10}</span>
                                  </div>
                                  <div className="h-2 bg-white/[0.05] rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-[#a88aff] rounded-full transition-all duration-300"
                                      style={{ width: `${Math.min(100, (owned.exp / maxExp) * 100)}%` }}
                                    />
                                  </div>
                                </div>
                              )}

                              <div className="flex items-center gap-2 font-sans">
                                {owned ? (
                                  <>
                                    <button
                                      onClick={() => feedSelectedPet(pt.id)}
                                      disabled={!hasFood}
                                      className={`h-9 px-3.5 rounded-xl border text-[13px] flex-1 cursor-pointer whitespace-nowrap ${
                                        hasFood
                                          ? 'border-purple-400/30 text-[#d6c8ff] hover:bg-purple-500/10'
                                          : 'border-white/[0.05] text-zinc-600 cursor-not-allowed'
                                      }`}
                                    >
                                      喂丹 ({totalPetFood})
                                    </button>
                                    <button
                                      onClick={() => setCompanionActive(pt.id)}
                                      className={`h-9 px-4 rounded-xl border text-[13px] cursor-pointer whitespace-nowrap ${
                                        isActive
                                          ? 'border-rose-400/40 text-rose-300 bg-rose-500/10'
                                          : 'border-[#a88aff]/40 text-zinc-100 hover:bg-[#a88aff]/15'
                                      }`}
                                    >
                                      {isActive ? '召回' : '出战'}
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    onClick={() => buyPetCompanion(pt)}
                                    className="h-9 px-4 rounded-xl border border-amber-400/35 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 text-[13px] w-full cursor-pointer whitespace-nowrap tabular-nums"
                                  >
                                    契约召唤 · {pt.price} 灵石
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </main>

        {/* MOBILE TREASURE SCREEN (百宝) */}
        <section className={`${
          mobilePane === 'treasure' ? 'flex lg:hidden' : 'hidden'
        } flex-1 flex-col min-h-0 p-4 justify-between gap-3.5 bg-[#05050a] overflow-hidden`}>
          <div className="space-y-3.5">
            {/* Compact Resource Strip */}
            <div className="p-3.5 rounded-2xl border border-white/[0.07] bg-[#0a0a14] grid grid-cols-3 gap-2 text-center font-sans">
              <div>
                <div className="text-[11px] text-zinc-500">灵石储备</div>
                <div className="text-sm font-bold text-amber-300 tabular-nums mt-0.5">{S.stones}</div>
              </div>
              <div>
                <div className="text-[11px] text-zinc-500">百草灵株</div>
                <div className="text-sm font-bold text-emerald-300 tabular-nums mt-0.5">{countItem('herb')}</div>
              </div>
              <div>
                <div className="text-[11px] text-zinc-500">乾坤收纳</div>
                <div className="text-sm font-bold text-indigo-300 tabular-nums mt-0.5">{totalInvQty} 件</div>
              </div>
            </div>

            {/* 2x2 Functional Entry Cards */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => { playSound('click', isMuted); setActiveModal('inventory'); }}
                className="p-4 min-h-[110px] rounded-2xl border border-indigo-400/30 bg-indigo-500/[0.06] active:scale-[0.98] text-left flex flex-col justify-between cursor-pointer transition-transform"
              >
                <div className="flex items-center justify-between">
                  <ShoppingBag size={20} className="text-indigo-300" />
                  <span className="text-xs font-sans text-indigo-200/80 tabular-nums">{totalInvQty} 件</span>
                </div>
                <div>
                  <div className="text-sm font-bold text-indigo-100">乾坤袋</div>
                  <div className="text-[11px] text-zinc-400 font-sans mt-0.5">丹药装备 · 秘籍灵材</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { playSound('click', isMuted); setActiveModal('shop'); }}
                className="p-4 min-h-[110px] rounded-2xl border border-amber-400/30 bg-amber-500/[0.06] active:scale-[0.98] text-left flex flex-col justify-between cursor-pointer transition-transform"
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">🏮</span>
                  <span className="text-xs font-sans text-amber-300 tabular-nums">{S.stones} 石</span>
                </div>
                <div>
                  <div className="text-sm font-bold text-amber-100">万宝坊市</div>
                  <div className="text-[11px] text-zinc-400 font-sans mt-0.5">珍宝奇药 · 神兵图纸</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { playSound('click', isMuted); setActiveModal('formations'); }}
                className={`p-4 min-h-[110px] rounded-2xl border active:scale-[0.98] text-left flex flex-col justify-between cursor-pointer transition-transform ${
                  activeSynergies.length > 0
                    ? 'border-amber-400/50 bg-amber-500/10'
                    : 'border-purple-400/30 bg-purple-500/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">☯</span>
                  <span className="text-xs font-sans text-purple-200 tabular-nums">{S.activeFormations.length}/{FORMATIONS.length} 阵</span>
                </div>
                <div>
                  <div className="text-sm font-bold text-purple-100">守护阵盘</div>
                  <div className="text-[11px] text-zinc-400 font-sans mt-0.5">
                    {activeSynergies.length > 0 ? `已激活 ${activeSynergies.length} 组连携` : '布阵护道 · 激活连携'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { playSound('click', isMuted); setActiveModal('cave'); }}
                className="p-4 min-h-[110px] rounded-2xl border border-teal-400/30 bg-teal-500/[0.06] active:scale-[0.98] text-left flex flex-col justify-between cursor-pointer transition-transform"
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">🏔️</span>
                  <span className="text-xs font-sans text-teal-300 tabular-nums">+{((caveCurrent.cultBonus) * 100).toFixed(0)}% 灵脉</span>
                </div>
                <div>
                  <div className="text-sm font-bold text-teal-100">洞府仙居</div>
                  <div className="text-[11px] text-zinc-400 font-sans mt-0.5 truncate">{caveCurrent.name}</div>
                </div>
              </button>
            </div>
          </div>

          {/* Bottom Summary Card */}
          <div className="p-3.5 rounded-2xl border border-white/[0.07] bg-[#0a0a14] font-sans space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">阵法连携</span>
              <span className="text-amber-300 font-medium truncate max-w-[65%]">
                {activeSynergyNames.length > 0 ? activeSynergyNames.join(' · ') : '尚未激活连携'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">闭关状态</span>
              <span className={S.seclusion?.active ? 'text-purple-300 font-medium' : 'text-zinc-500'}>
                {S.seclusion?.active ? '闭关潜修中' : '当前空闲'}
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: CLEAN CHRONICLE LOG */}
        <aside className={`${
          mobilePane === 'log' ? 'flex flex-1 min-h-0' : 'hidden'
        } lg:flex lg:flex-none w-full lg:w-[340px] xl:w-[370px] shrink-0 lg:border-l border-white/[0.06] bg-[#080811]/70 flex-col min-h-0`}>
          <div className="h-12 px-5 border-b border-white/[0.05] flex items-center justify-between shrink-0">
            <span className="text-sm font-semibold text-zinc-300 tracking-wider flex items-center gap-2">
              <Scroll size={15} className="text-[#a88aff]" />
              <span>仙灵秘录</span>
            </span>
            <button
              onClick={() => setLogs(logs.slice(-2))}
              className="text-xs text-zinc-500 hover:text-zinc-300 font-sans cursor-pointer"
            >
              精简
            </button>
          </div>
          <div className="flex-1 p-4 overflow-y-auto space-y-2.5 min-h-0 font-sans text-[13px] leading-relaxed">
            {logs.map(log => {
              let textCol = 'text-zinc-400';
              if (log.type === 'title') textCol = 'text-[#d6c8ff] font-semibold border-b border-white/[0.06] pb-1.5';
              else if (log.type === 'system') textCol = 'text-zinc-500';
              else if (log.type === 'success') textCol = 'text-emerald-400';
              else if (log.type === 'danger') textCol = 'text-rose-400';
              else if (log.type === 'gold') textCol = 'text-amber-300 font-medium';
              else if (log.type === 'combat') textCol = 'text-orange-300';
              else if (log.type === 'dao') textCol = 'text-purple-300 font-medium';
              else if (log.type === 'info') textCol = 'text-sky-300';

              return (
                <div key={log.id} className={`${textCol} flex items-start gap-1.5`}>
                  {log.type !== 'title' && <span className="text-zinc-600 select-none">·</span>}
                  <span className="break-words">{log.text}</span>
                </div>
              );
            })}
            <div ref={logEndRef} />
          </div>
        </aside>
      </div>

      {/* MOBILE PINNED BOTTOM NAVIGATION BAR (< lg) */}
      <nav className="lg:hidden h-14 shrink-0 border-t border-white/[0.08] bg-[#080810]/95 backdrop-blur-md grid grid-cols-4 items-center px-2 font-sans">
        {([
          { key: 'play', label: '修行', Icon: Flame },
          { key: 'status', label: '道体', Icon: User },
          { key: 'treasure', label: '百宝', Icon: ShoppingBag },
          { key: 'log', label: '秘录', Icon: Scroll },
        ] as const).map(({ key, label, Icon }) => {
          const active = mobilePane === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => { playSound('click', isMuted); setMobilePane(key); }}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                active ? 'text-[#c4b0ff]' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Icon size={18} className={active ? 'text-[#a88aff]' : ''} />
              <span className="text-[11px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* RENDER MODAL OVERLAYS */}

      {/* 1. Breakthrough Modal */}
      {activeModal === 'breakthrough' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="max-w-sm w-full p-6 border border-purple-500/30 bg-[#0b0b14] rounded-2xl text-center space-y-5 shadow-2xl">
            <h3 className="text-base font-bold tracking-widest text-[#d6c8ff]">渡劫破境</h3>
            <div>
              <p className="text-sm font-semibold text-zinc-200">
                {rCurrent.name} → {rNext?.name}
              </p>
              <p className="text-sm text-emerald-400 font-sans font-bold mt-2.5 tabular-nums">
                成功率：{btChancePct.toFixed(1)}%
              </p>
              <p className="text-xs text-zinc-500 font-sans mt-1.5 tabular-nums">
                基础 {(rNext!.baseChance * 100).toFixed(0)}% + 悟性 {(S.wit * 1.2).toFixed(1)}%
                {S.btBoost > 0 ? ` + 丹药 ${Math.floor(S.btBoost * 100)}%` : ''}
                {S.season === 3 ? ' + 秋序 3%' : ''}
              </p>
            </div>
            <div className="flex gap-2.5 font-sans">
              <button
                onClick={confirmBreakthrough}
                className="flex-1 h-10 border border-emerald-500/40 hover:bg-emerald-500/15 text-emerald-300 text-[13px] font-medium rounded-xl cursor-pointer whitespace-nowrap"
              >
                立即突破
              </button>
              <button
                onClick={() => setActiveModal(null)}
                className="flex-1 h-10 border border-white/10 text-zinc-400 hover:text-zinc-200 text-[13px] rounded-xl cursor-pointer whitespace-nowrap"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Inventory Modal */}
      {activeModal === 'inventory' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="max-w-4xl w-full max-h-[85vh] border border-white/10 bg-[#0b0b14] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-white/[0.06] flex justify-between items-center shrink-0">
              <h3 className="text-sm font-bold text-zinc-200 tracking-widest">九幽乾坤袋</h3>
              <button onClick={() => setActiveModal(null)} className="text-zinc-400 hover:text-zinc-100 text-[13px] font-sans cursor-pointer">关闭</button>
            </div>

            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {/* Equipped Slots */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-sans">
                {(['weapon', 'armor', 'ring', 'accessory'] as const).map(slot => {
                  const slotNames = { weapon: '武器', armor: '防具', ring: '指环', accessory: '法宝' };
                  const eqId = S.equipped?.[slot];
                  const eqItem = eqId ? ITEMS.find(x => x.id === eqId) : null;
                  return (
                    <div key={slot} className="p-3 border border-white/[0.07] bg-white/[0.02] rounded-xl flex flex-col justify-between">
                      <span className="text-[11px] text-zinc-500">{slotNames[slot]}</span>
                      {eqItem ? (
                        <div className="flex items-center justify-between gap-1.5 mt-1">
                          <span className="text-xs text-amber-300 truncate">{eqItem.name}</span>
                          <button onClick={() => unequipItem(slot)} className="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer shrink-0">
                            卸下
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-600 mt-1">空置</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] font-sans overflow-x-auto">
                {([
                  { key: 'all', label: '全部' },
                  { key: 'pill', label: '丹药' },
                  { key: 'equip', label: '装备' },
                  { key: 'mat', label: '材料' },
                  { key: 'manual', label: '心法' },
                  { key: 'recipe', label: '丹方' },
                  { key: 'blueprint', label: '图谱' },
                ] as const).map(f => (
                  <button
                    key={f.key}
                    onClick={() => setInvFilter(f.key)}
                    className={`h-8 px-3.5 rounded-lg text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                      invFilter === f.key ? 'bg-white/10 text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Inventory Items */}
              {S.inv.filter(i => {
                const d = ITEMS.find(x => x.id === i.id);
                return d && (invFilter === 'all' || categorizeItem(d) === invFilter);
              }).length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-10 font-sans">暂无此类物品</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
                  {S.inv.map(item => {
                    const d = ITEMS.find(x => x.id === item.id);
                    if (!d || (invFilter !== 'all' && categorizeItem(d) !== invFilter)) return null;
                    const isEquip = ['atk', 'def', 'hp', 'eff'].includes(d.effect);
                    const meta = getItemDisplayMeta(d);
                    const sellRate = S.activeCompanion === 'ziling' ? 0.75 : 0.6;
                    const unitSell = Math.max(5, Math.floor(d.price * sellRate));

                    return (
                      <div key={item.id} className="p-3.5 border border-white/[0.07] bg-white/[0.02] rounded-xl flex justify-between items-center gap-2.5">
                        <div className="min-w-0">
                          <div className={`text-[13px] font-semibold ${meta.color} flex items-center gap-1.5 truncate`}>
                            <span className="text-[11px] text-zinc-500">{meta.label}</span>
                            <span className="text-zinc-700">·</span>
                            <span className="truncate">{d.name}</span>
                            <span className="text-xs text-zinc-400 font-normal tabular-nums">×{item.qty}</span>
                          </div>
                          <p className="text-xs text-zinc-500 mt-1 truncate">{d.desc}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => useInventoryItem(item.id)}
                            className={`h-8 px-3 rounded-lg text-xs border cursor-pointer whitespace-nowrap ${
                              isEquip
                                ? 'border-amber-400/30 text-amber-300 hover:bg-amber-500/10'
                                : 'border-purple-400/30 text-[#d6c8ff] hover:bg-purple-500/10'
                            }`}
                          >
                            {isEquip ? '装备' : (d.effect === 'recipe' || d.effect === 'blueprint') ? '研习' : '使用'}
                          </button>
                          <button
                            onClick={() => sellInventoryItem(item.id, false)}
                            title={`单卖 +${unitSell} 灵石`}
                            className="h-8 px-2.5 rounded-lg text-xs border border-white/[0.08] hover:border-amber-400/40 text-amber-300/90 hover:bg-amber-500/10 cursor-pointer whitespace-nowrap tabular-nums"
                          >
                            售+{unitSell}
                          </button>
                          {item.qty >= 2 && (
                            <button
                              onClick={() => sellInventoryItem(item.id, true)}
                              title={`全部出售 +${unitSell * item.qty} 灵石`}
                              className="h-8 px-2.5 rounded-lg text-xs border border-white/[0.08] hover:border-amber-400/40 text-zinc-400 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                            >
                              全售
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Shop Modal */}
      {activeModal === 'shop' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="max-w-4xl w-full max-h-[85vh] border border-white/10 bg-[#0b0b14] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-white/[0.06] flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3.5">
                <h3 className="text-sm font-bold text-zinc-200 tracking-widest">万宝坊市</h3>
                <span className="text-[13px] text-amber-300 font-sans tabular-nums">灵石：{S.stones}</span>
                {S.activeCompanion === 'ziling' && (
                  <span className="text-xs text-pink-300 font-sans">· 紫灵九折</span>
                )}
              </div>
              <button onClick={() => setActiveModal(null)} className="text-zinc-400 hover:text-zinc-100 text-[13px] font-sans cursor-pointer">关闭</button>
            </div>

            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] font-sans overflow-x-auto">
                {([
                  { key: 'all', label: '全部' },
                  { key: 'pill', label: '丹药' },
                  { key: 'equip', label: '装备' },
                  { key: 'mat', label: '材料' },
                  { key: 'manual', label: '心法' },
                  { key: 'recipe', label: '丹方' },
                  { key: 'blueprint', label: '图谱' },
                ] as const).map(f => (
                  <button
                    key={f.key}
                    onClick={() => setShopFilter(f.key)}
                    className={`h-8 px-3.5 rounded-lg text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                      shopFilter === f.key ? 'bg-white/10 text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
                {ITEMS.map(item => {
                  if (shopFilter !== 'all' && categorizeItem(item) !== shopFilter) return null;
                  const meta = getItemDisplayMeta(item);
                  const finalPrice = Math.floor(item.price * (S.activeCompanion === 'ziling' ? 0.9 : 1.0));
                  const recipeLearned = Boolean(item.recipeId && S.recipes.includes(item.recipeId));
                  const blueprintLearned = Boolean(item.blueprintId && (S.blueprints || []).includes(item.blueprintId));

                  return (
                    <div key={item.id} className="p-3.5 border border-white/[0.07] bg-white/[0.02] rounded-xl flex justify-between items-center gap-2.5">
                      <div className="min-w-0">
                        <div className={`text-[13px] font-semibold ${meta.color} flex items-center gap-1.5 truncate`}>
                          <span className="text-[11px] text-zinc-500">{meta.label}</span>
                          <span className="text-zinc-700">·</span>
                          <span className="truncate">{item.name}</span>
                          {(recipeLearned || blueprintLearned) && <span className="text-[11px] text-emerald-400 shrink-0">· 已掌握</span>}
                        </div>
                        <p className="text-xs text-zinc-500 mt-1 truncate">{item.desc}</p>
                      </div>
                      <button
                        onClick={() => buyMarketItem(item)}
                        className="h-8 px-3 rounded-lg border border-amber-400/30 hover:border-amber-400 hover:bg-amber-500/10 text-amber-300 text-xs shrink-0 cursor-pointer whitespace-nowrap tabular-nums"
                      >
                        {finalPrice} 灵石
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Cave Dwelling Modal */}
      {activeModal === 'cave' && (() => {
        const rates = getSeclusionRates();
        const sec = S.seclusion;
        const isSecluding = Boolean(sec?.active);
        const remainingMs = sec?.active ? Math.max(0, sec.endTime - nowMs) : 0;
        const totalMs = sec?.active ? Math.max(1, sec.endTime - sec.startTime) : 1;
        const elapsedMs = sec?.active ? Math.min(totalMs, Math.max(0, nowMs - sec.startTime)) : 0;
        const pct = sec?.active ? Math.min(100, (elapsedMs / totalMs) * 100) : 0;
        const nextTickSec = sec?.active ? Math.max(1, Math.ceil((SECLUSION_TICK_MS - (elapsedMs % SECLUSION_TICK_MS)) / 1000)) : 30;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="max-w-xl w-full max-h-[88vh] overflow-y-auto p-6 border border-white/10 bg-[#0b0b14] rounded-2xl space-y-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-sm font-bold text-amber-300 tracking-wider">洞府仙居</h3>
                  <span className="text-xs text-zinc-500 font-sans">· {caveCurrent.name}</span>
                </div>
                <button onClick={() => setActiveModal(null)} className="text-[13px] text-zinc-400 hover:text-zinc-100 font-sans cursor-pointer">关闭</button>
              </div>

              {/* Cave Stats Summary */}
              <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] font-sans text-center">
                <div>
                  <div className="text-[11px] text-zinc-500">当前洞府</div>
                  <div className="text-sm font-bold text-zinc-200 mt-1">{caveCurrent.name}</div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">修炼增效</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1 tabular-nums">+{(caveCurrent.cultBonus * 100).toFixed(0)}%</div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">采药增效</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1 tabular-nums">+{(caveCurrent.gatherBonus * 100).toFixed(0)}%</div>
                </div>
              </div>

              {/* Seclusion Idle Cultivation System (闭关潜修) */}
              <div className="p-4 border border-purple-500/25 bg-purple-500/[0.04] rounded-2xl space-y-4 font-sans">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-[#d6c8ff] font-serif tracking-wider flex items-center gap-2">
                      <span>闭关潜修</span>
                      {isSecluding && (
                        <span className="text-[11px] font-sans font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-400/35 px-2 py-0.5 rounded-full flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          潜修中
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      按当前修炼总倍率（+{(rates.eff * rates.caveCultMult * 100 - 100).toFixed(0)}%）自动积累修为，每 30 秒定时领取灵石与灵草
                    </p>
                  </div>
                </div>

                {isSecluding && sec ? (
                  <div className="space-y-3.5">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs tabular-nums">
                        <span className="text-zinc-400">
                          闭关进度（{sec.completedTicks}/{sec.totalTicks} 轮 · 下次领取 {nextTickSec}s 后）
                        </span>
                        <span className="text-[#c4b0ff] font-semibold">剩余 {formatCountdown(remainingMs)}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#a88aff] to-emerald-400 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-black/30 border border-white/[0.06] text-center tabular-nums">
                      <div>
                        <div className="text-[11px] text-zinc-500">已积修为</div>
                        <div className="text-sm font-bold text-sky-300 mt-0.5">+{sec.gainedCult}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-zinc-500">已领灵石</div>
                        <div className="text-sm font-bold text-amber-300 mt-0.5">+{sec.gainedStones}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-zinc-500">已领灵草</div>
                        <div className="text-sm font-bold text-emerald-300 mt-0.5">+{sec.gainedHerbs}</div>
                      </div>
                    </div>

                    <button
                      onClick={stopSeclusionEarly}
                      className="h-10 px-4 border border-rose-400/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-200 text-[13px] font-medium rounded-xl w-full cursor-pointer transition-colors"
                    >
                      提前出关（保留已获资源）
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {/* Duration Selector (1-8 hours) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400">设定挂机时长</span>
                        <span className="text-[#d6c8ff] font-bold tabular-nums">{secludeHours} 小时</span>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {[1, 2, 4, 8].map(h => (
                          <button
                            key={h}
                            onClick={() => { playSound('click', isMuted); setSecludeHours(h); }}
                            className={`h-9 rounded-xl border text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                              secludeHours === h
                                ? 'border-purple-400/70 bg-purple-500/20 text-[#e4dcff]'
                                : 'border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            {h} 小时
                          </button>
                        ))}
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={8}
                        step={1}
                        value={secludeHours}
                        onChange={e => setSecludeHours(Number(e.target.value))}
                        className="w-full accent-[#a88aff] cursor-pointer"
                        aria-label="闭关挂机时长"
                      />
                    </div>

                    {/* Expected Yield Preview */}
                    <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-black/30 border border-white/[0.06] text-center tabular-nums">
                      <div>
                        <div className="text-[11px] text-zinc-500">预计总修为</div>
                        <div className="text-sm font-bold text-sky-300 mt-0.5">+{rates.cultPerHour * secludeHours}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-zinc-500">预计总灵石</div>
                        <div className="text-sm font-bold text-amber-300 mt-0.5">+{rates.stonesPerHour * secludeHours}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-zinc-500">预计总灵草</div>
                        <div className="text-sm font-bold text-emerald-300 mt-0.5">+{rates.herbsPerHour * secludeHours}</div>
                      </div>
                    </div>

                    <button
                      onClick={() => startSeclusion(secludeHours)}
                      className="h-10 px-4 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/50 text-[#e4dcff] text-[13px] font-semibold rounded-xl w-full cursor-pointer transition-colors"
                    >
                      开启闭关潜修（{secludeHours} 小时）
                    </button>
                  </div>
                )}
              </div>

              {/* Cave Upgrade Section */}
              {caveNext ? (
                <div className="p-4 border border-white/[0.07] bg-white/[0.02] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans">
                  <div className="text-[13px] text-zinc-300">
                    扩建下一级：<span className="text-[#c4b0ff] font-bold">{caveNext.name}</span> · 需 <span className="text-amber-300 font-bold tabular-nums">{caveNext.cost}</span> 灵石
                  </div>
                  <button
                    onClick={upgradeCaveDwelling}
                    className="h-9 px-4 bg-white/[0.04] hover:bg-purple-500/20 border border-purple-400/35 text-[#d6c8ff] text-[13px] font-medium rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                  >
                    升级洞府
                  </button>
                </div>
              ) : (
                <p className="text-[13px] text-amber-300 text-center font-sans">洞府已臻至圆满极境。</p>
              )}
            </div>
          </div>
        );
      })()}

      {/* 5. Sect Contribution Shop Modal */}
      {activeModal === 'sectShop' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="max-w-4xl w-full max-h-[85vh] border border-white/10 bg-[#0b0b14] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-white/[0.06] flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3.5">
                <h3 className="text-sm font-bold text-zinc-200 tracking-widest">宗门天库兑换</h3>
                <span className="text-[13px] text-[#c4b0ff] font-sans tabular-nums">贡献：{S.sectContribute}</span>
                <span className="text-xs text-zinc-500 font-sans">· {['外门弟子', '内门执事', '宗门长老', '隐世宗主'][S.sectRank]}</span>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-zinc-400 hover:text-zinc-100 text-[13px] font-sans cursor-pointer">关闭</button>
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
                {SECT_SHOP_ITEMS.map(item => {
                  const minRank = item.minRank || 0;
                  const rankLocked = S.sectRank < minRank;
                  const rankLabel = ['外门弟子', '内门执事', '宗门长老', '隐世宗主'][minRank];

                  const buySectItem = () => {
                    playSound('click', isMuted);
                    if (rankLocked) {
                      addLog(`职位不足！兑换【${item.name}】需晋升为【${rankLabel}】。`, 'danger');
                      return;
                    }
                    if (S.sectContribute < item.cost) {
                      addLog('仙门奉献值功高不足！无法支取。', 'danger');
                      return;
                    }
                    let nextInv = [...S.inv];
                    const existing = nextInv.find(x => x.id === item.id);
                    if (existing) existing.qty += item.quantity;
                    else nextInv.push({ id: item.id, qty: item.quantity });
                    addLog(`兑换成功！耗费 ${item.cost} 奉献值领取【${item.name}】×${item.quantity}。`, 'gold');
                    setS(prev => ({
                      ...prev,
                      sectContribute: prev.sectContribute - item.cost,
                      inv: nextInv
                    }));
                  };

                  const actualItem = ITEMS.find(x => x.id === item.id);
                  const meta = actualItem ? getItemDisplayMeta(actualItem) : { color: 'text-zinc-200', label: '仙材' };
                  const blueprintLearned = Boolean(actualItem?.blueprintId && (S.blueprints || []).includes(actualItem.blueprintId));

                  return (
                    <div key={item.id} className={`p-3.5 border border-white/[0.07] bg-white/[0.02] rounded-xl flex justify-between items-center gap-2.5 ${rankLocked ? 'opacity-60' : ''}`}>
                      <div className="min-w-0">
                        <div className={`text-[13px] font-semibold ${meta.color} flex items-center gap-1.5 truncate`}>
                          <span className="text-[11px] text-zinc-500">{meta.label}</span>
                          <span className="text-zinc-700">·</span>
                          <span className="truncate">{item.name} ×{item.quantity}</span>
                          {blueprintLearned && <span className="text-[11px] text-emerald-400 shrink-0">· 已掌握</span>}
                          {minRank > 0 && (
                            <span className="text-[11px] text-amber-400/80 shrink-0">· 需{rankLabel.slice(-2)}</span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-500 mt-1 truncate">
                          {actualItem ? actualItem.desc : '宗门珍稀炼器原料'}
                        </p>
                      </div>
                      <button
                        onClick={buySectItem}
                        disabled={rankLocked}
                        className={`h-8 px-3.5 rounded-lg border text-xs shrink-0 whitespace-nowrap tabular-nums ${
                          rankLocked
                            ? 'border-white/[0.06] text-zinc-500 cursor-not-allowed'
                            : 'border-purple-400/35 hover:border-purple-400 hover:bg-purple-500/15 text-[#d6c8ff] cursor-pointer'
                        }`}
                      >
                        {item.cost} 贡献
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. Formations / Arrays Modal */}
      {activeModal === 'formations' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="max-w-4xl w-full max-h-[86vh] border border-white/10 bg-[#0b0b14] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-white/[0.06] flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
                  className={`w-7 h-7 rounded-full border border-dashed flex items-center justify-center text-sm select-none ${
                    activeSynergies.length > 0
                      ? 'border-amber-300 bg-amber-500/20 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                      : 'border-amber-400/60 bg-amber-500/10 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.25)]'
                  }`}
                >
                  ☯
                </motion.div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-sm font-bold text-zinc-200 tracking-widest">守护阵盘</h3>
                  <span className="text-xs text-zinc-500 font-sans tabular-nums">
                    已布 {S.activeFormations.length}/{FORMATIONS.length} · 连携 {activeSynergies.length}/{FORMATION_SYNERGIES.length}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="text-zinc-400 hover:text-zinc-100 text-[13px] font-sans cursor-pointer whitespace-nowrap shrink-0"
              >
                关闭
              </button>
            </div>
            
            <div className="flex-1 p-6 overflow-y-auto space-y-5">
              {/* Central Array Core & Synergy Hub Banner */}
              <div
                className={`p-5 rounded-2xl border relative overflow-hidden transition-all duration-300 ${
                  activeSynergies.length > 0
                    ? 'bg-gradient-to-br from-amber-950/35 via-stone-900/80 to-purple-950/30 border-amber-400/50 shadow-[0_0_28px_rgba(251,191,36,0.18)]'
                    : 'bg-gradient-to-r from-purple-950/30 via-stone-900/60 to-amber-950/30 border-purple-500/20'
                }`}
              >
                {activeSynergies.length > 0 && (
                  <motion.div
                    animate={{ opacity: [0.25, 0.5, 0.25] }}
                    transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                    className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.16),transparent_60%)] pointer-events-none"
                  />
                )}

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
                  <div className="flex items-center gap-3.5">
                    <div className="relative shrink-0">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 24, ease: 'linear' }}
                        className={`w-12 h-12 rounded-full border border-dashed flex items-center justify-center text-xl select-none ${
                          activeSynergies.length > 0
                            ? 'border-amber-300 bg-amber-500/20 shadow-[0_0_20px_rgba(251,191,36,0.4)]'
                            : 'border-amber-400/60 bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.25)]'
                        }`}
                      >
                        ☸️
                      </motion.div>
                      {S.activeFormations.length > 0 && (
                        <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-400"></span>
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h4 className="text-sm font-bold text-amber-300 font-serif tracking-wider">
                          守护阵盘周天中枢
                        </h4>
                        <span className="text-xs text-zinc-400 font-sans tabular-nums">
                          运转阵法: <span className="text-emerald-400 font-bold">{S.activeFormations.length}</span> / {FORMATIONS.length}
                        </span>
                        <span className="text-zinc-600">·</span>
                        <span className="text-xs text-zinc-400 font-sans tabular-nums">
                          阵法连携: <span className={activeSynergies.length > 0 ? 'text-amber-300 font-bold' : 'text-zinc-400 font-medium'}>{activeSynergies.length}</span> / {FORMATION_SYNERGIES.length}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed font-sans">
                        {activeSynergies.length > 0
                          ? '✦ 金辉共鸣已成！连携大阵正协同周天法则运转，联动属性已实时灌注本命修为与攻防面板。'
                          : S.activeFormations.length > 0
                            ? '✦ 诸天星位阵眼互为犄角，若再激活成对连携阵法即可引动金色共鸣增幅。'
                            : '✧ 阵盘诸位尚处静默状态，激活特定双阵组合即可唤醒高阶阵法连携。'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Hub Synergy Status & Full Recipe Progress Strip */}
                <div className="mt-4 pt-3.5 border-t border-white/[0.06] relative z-10">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold text-amber-200 tracking-wider font-serif flex items-center gap-2">
                      <span>✦ 阵法连携联动谱</span>
                      {activeSynergies.length > 0 && (
                        <span className="text-[10px] font-sans font-semibold text-amber-300 bg-amber-400/15 border border-amber-400/40 px-2 py-0.5 rounded shadow-[0_0_10px_rgba(251,191,36,0.25)]">
                          联动加成生效中
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-zinc-400 font-sans tabular-nums">
                      已共鸣 {activeSynergies.length}/{FORMATION_SYNERGIES.length} 组
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {FORMATION_SYNERGIES.map(syn => {
                      const matchedCount = syn.requires.filter(reqId => S.activeFormations.includes(reqId)).length;
                      const isSynergyActive = matchedCount === syn.requires.length;
                      const reqNames = syn.requires.map(reqId => ({
                        id: reqId,
                        name: FORMATIONS.find(f => f.id === reqId)?.name || reqId,
                        owned: S.activeFormations.includes(reqId)
                      }));

                      return (
                        <div
                          key={syn.id}
                          className={`relative rounded-xl p-3 border transition-all duration-200 overflow-hidden ${
                            isSynergyActive
                              ? 'border-amber-400/75 bg-gradient-to-br from-amber-500/15 via-stone-950/90 to-amber-900/20 shadow-[0_0_18px_rgba(251,191,36,0.24)]'
                              : matchedCount === 1
                                ? 'border-amber-500/25 bg-stone-950/60'
                                : 'border-white/[0.06] bg-stone-950/40 opacity-85'
                          }`}
                        >
                          {isSynergyActive && (
                            <motion.div
                              animate={{ opacity: [0.25, 0.65, 0.25] }}
                              transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
                              className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.18),transparent_70%)] pointer-events-none"
                            />
                          )}

                          <div className="flex items-center justify-between gap-2 relative z-10">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className={`text-sm shrink-0 ${isSynergyActive ? 'drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]' : 'opacity-70'}`}>
                                {syn.icon}
                              </span>
                              <span className={`text-xs font-bold font-serif truncate ${isSynergyActive ? 'text-amber-200' : 'text-zinc-300'}`}>
                                {syn.name}
                              </span>
                            </div>
                            <span
                              className={`text-[11px] font-sans font-bold tabular-nums shrink-0 ${
                                isSynergyActive
                                  ? 'text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]'
                                  : matchedCount === 1
                                    ? 'text-amber-400/80'
                                    : 'text-zinc-500'
                              }`}
                            >
                              {isSynergyActive ? '✦ 已连携 2/2' : `进度 ${matchedCount}/2`}
                            </span>
                          </div>

                          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-sans relative z-10 flex-wrap">
                            {reqNames.map((req, idx) => (
                              <React.Fragment key={req.id}>
                                <span className={req.owned ? 'text-amber-300 font-medium' : 'text-zinc-500'}>
                                  {req.owned ? '✓' : '○'} {req.name}
                                </span>
                                {idx === 0 && <span className="text-zinc-600">+</span>}
                              </React.Fragment>
                            ))}
                          </div>

                          <div className={`mt-1 text-[11px] font-sans relative z-10 flex items-center gap-1.5 flex-wrap ${isSynergyActive ? 'text-amber-100 font-medium' : 'text-zinc-400'}`}>
                            <span>{syn.bonusLabels.join(' · ')}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Formations Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FORMATIONS.map((form, idx) => {
                  const active = S.activeFormations.includes(form.id);
                  const linkedSynergies = activeSynergies.filter(syn => syn.requires.includes(form.id));
                  const hasSynergy = linkedSynergies.length > 0;
                  const meta = FORMATION_META[form.id] || {
                    icon: '✨',
                    attrName: '大阵加持',
                    formattedVal: `+${form.val}`,
                    borderColor: 'border-amber-500/40',
                    glowColor: 'rgba(245,158,11,0.2)',
                    streamText: '法印运转 · 护道生息',
                    energyType: '先天道韵'
                  };
                  const [matType, matQtyStr] = form.matCost.split(':');
                  const matQty = parseInt(matQtyStr || '1');
                  const ownedMat = countItem(matType);
                  const matName = ITEMS.find(x => x.id === matType)?.name || matType;
                  
                  return (
                    <div
                      key={form.id}
                      className={`relative p-3.5 rounded-2xl flex flex-col justify-between transition-all duration-300 overflow-hidden ${
                        hasSynergy
                          ? 'border border-amber-400/80 ring-1 ring-amber-400/35 bg-gradient-to-br from-amber-950/35 via-stone-950 to-stone-900/95 shadow-[0_0_28px_rgba(251,191,36,0.30)]'
                          : active
                            ? `border ${meta.borderColor} bg-gradient-to-br from-stone-900/90 via-stone-950 to-stone-900/90 shadow-[0_0_20px_${meta.glowColor}]`
                            : 'border border-stone-800/80 bg-stone-900/30 hover:border-stone-700/80'
                      }`}
                    >
                      {/* Extra Golden Aura Layer when participating in an active synergy */}
                      {hasSynergy && (
                        <>
                          <motion.div
                            animate={{ opacity: [0.35, 0.75, 0.35], scale: [1, 1.03, 1] }}
                            transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
                            className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.22),transparent_65%)] pointer-events-none"
                          />
                          <div className="absolute -inset-px rounded-2xl border border-amber-300/30 pointer-events-none" />
                        </>
                      )}

                      {/* Active Ambient Glow Background */}
                      {active && (
                        <div
                          className="absolute -right-8 -top-8 w-28 h-28 rounded-full blur-2xl pointer-events-none opacity-30"
                          style={{ backgroundColor: hasSynergy ? 'rgba(251,191,36,0.45)' : meta.glowColor }}
                        />
                      )}

                      <div>
                        {/* Top Card Title & Active State Beacon */}
                        <div className="flex justify-between items-start gap-2 relative z-10">
                          <div className="flex items-center gap-2.5">
                            {active ? (
                              <div className="relative">
                                <motion.div
                                  animate={{ rotate: 360 }}
                                  transition={{ repeat: Infinity, duration: hasSynergy ? 7 : 10, ease: 'linear' }}
                                  className={`w-7 h-7 rounded-full border border-dashed flex items-center justify-center text-sm select-none ${
                                    hasSynergy
                                      ? 'border-amber-300 bg-amber-400/20 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.65)]'
                                      : 'border-amber-400/50 bg-amber-500/10 shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                                  }`}
                                >
                                  ☯
                                </motion.div>
                                <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${hasSynergy ? 'bg-amber-300' : 'bg-emerald-400'}`}></span>
                                  <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${hasSynergy ? 'bg-amber-400' : 'bg-emerald-500'}`}></span>
                                </span>
                              </div>
                            ) : (
                              <div className="w-7 h-7 rounded-full border border-stone-800 bg-stone-950/60 flex items-center justify-center text-sm opacity-60">
                                ☸️
                              </div>
                            )}

                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`text-sm font-bold font-serif ${hasSynergy ? 'text-amber-100 drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]' : active ? 'text-amber-200 drop-shadow-[0_0_6px_rgba(251,191,36,0.3)]' : 'text-zinc-200'}`}>
                                  {form.name}
                                </span>
                                {active && (
                                  <span className="text-[11px] text-amber-300/90 font-sans">
                                    · 护持中
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-zinc-400 mt-0.5 leading-snug">{form.desc}</p>
                            </div>
                          </div>

                          {/* Live Dynamic Status Indicator */}
                          {active && (
                            <div className="flex flex-col items-end shrink-0">
                              {hasSynergy ? (
                                <span className="text-[11px] text-amber-200 font-bold bg-amber-500/20 border border-amber-400/60 px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-[0_0_12px_rgba(251,191,36,0.35)]">
                                  <span>✦</span>
                                  <span>金辉连携</span>
                                </span>
                              ) : (
                                <span className="text-[11px] text-emerald-400 font-bold bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                  周天运转
                                </span>
                              )}
                              <span className="text-[10px] text-zinc-500 font-sans mt-1 tracking-tight tabular-nums">
                                {hasSynergy ? '连携共鸣 100%' : '共鸣率 100%'}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Golden Synergy Resonance Strip inside card when linked */}
                        {hasSynergy && (
                          <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-400/40 relative z-10 flex items-center justify-between gap-2 shadow-[0_0_12px_rgba(251,191,36,0.16)]">
                            <span className="text-[11px] font-bold text-amber-200 font-serif truncate">
                              ✦ 连携：{linkedSynergies.map(s => s.name).join(' · ')}
                            </span>
                            <span className="text-[11px] text-amber-300 font-sans shrink-0 tabular-nums">
                              {linkedSynergies.flatMap(s => s.bonusLabels).join(' / ')}
                            </span>
                          </div>
                        )}

                        {/* DYNAMIC NUMERICAL BONUS FLOATING EFFECT (已激活阵法具体数值浮动效果) */}
                        {active && (
                          <div className="my-3 relative z-10">
                            {/* Floating Bonus Capsule */}
                            <motion.div
                              animate={{
                                y: [-2.5, 2.5, -2.5],
                                boxShadow: [
                                  '0 2px 8px rgba(0,0,0,0.5)',
                                  hasSynergy ? '0 4px 20px rgba(251,191,36,0.4)' : `0 4px 16px ${meta.glowColor}`,
                                  '0 2px 8px rgba(0,0,0,0.5)'
                                ]
                              }}
                              transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
                              className={`relative overflow-hidden p-2.5 rounded-xl bg-black/50 border flex items-center justify-between backdrop-blur-sm ${
                                hasSynergy ? 'border-amber-400/45' : 'border-white/10'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center text-base shadow-inner shrink-0 select-none ${
                                  hasSynergy ? 'bg-amber-500/15 border-amber-400/40' : 'bg-white/5 border-white/10'
                                }`}>
                                  {meta.icon}
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] text-zinc-400">大阵加持:</span>
                                    <span className="text-[13px] font-bold text-amber-300 font-sans tracking-wide">
                                      {meta.attrName}
                                    </span>
                                    <span className="text-sm font-extrabold text-amber-200 font-sans tabular-nums drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]">
                                      {meta.formattedVal}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-zinc-400 font-serif flex items-center gap-1">
                                    <span className="text-amber-400/80">✦ {meta.energyType}:</span>
                                    <span className="text-zinc-500 truncate max-w-[160px] sm:max-w-none">{meta.streamText}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Continuous Upward Floating Numerical Particles (数值向上浮动流光效果) */}
                              <div className="relative h-10 w-24 overflow-visible flex items-center justify-end pr-1 shrink-0">
                                {/* Primary Floating Stream Value */}
                                <motion.div
                                  animate={{
                                    y: [8, -14],
                                    opacity: [0, 1, 0],
                                    scale: [0.85, 1.1, 0.95]
                                  }}
                                  transition={{
                                    repeat: Infinity,
                                    duration: 2.2,
                                    ease: 'easeOut',
                                    delay: (idx % 3) * 0.35
                                  }}
                                  className="absolute right-0 text-xs font-black text-amber-300 font-sans tabular-nums tracking-wider pointer-events-none select-none drop-shadow-[0_0_8px_rgba(245,158,11,0.9)] whitespace-nowrap"
                                >
                                  {meta.formattedVal} ⇡
                                </motion.div>

                                {/* Secondary Ethereal Flow Indicator */}
                                <motion.div
                                  animate={{
                                    y: [12, -8],
                                    opacity: [0, 0.9, 0],
                                    scale: [0.75, 1, 0.8]
                                  }}
                                  transition={{
                                    repeat: Infinity,
                                    duration: 2.6,
                                    ease: 'easeOut',
                                    delay: ((idx % 3) * 0.35) + 1.1
                                  }}
                                  className={`absolute right-0 text-[10px] font-bold font-serif pointer-events-none select-none whitespace-nowrap ${
                                    hasSynergy ? 'text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]' : 'text-purple-300'
                                  }`}
                                >
                                  {hasSynergy ? '✦ 连携金辉' : '✦ 阵力灌注'}
                                </motion.div>
                              </div>
                            </motion.div>

                            {/* Cosmic Energy Flow Conduit Bar */}
                            <div className="w-full h-1.5 bg-stone-950/80 rounded-full overflow-hidden mt-2 border border-white/[0.03] relative">
                              <motion.div
                                animate={{ x: ['-100%', '200%'] }}
                                transition={{ repeat: Infinity, duration: hasSynergy ? 1.6 : 2.2, ease: 'linear' }}
                                className={`w-1/3 h-full bg-gradient-to-r from-transparent to-transparent ${
                                  hasSynergy
                                    ? 'via-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.95)]'
                                    : 'via-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)]'
                                }`}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Card Footer: Status or Activation Button */}
                      <div className="mt-3 flex justify-between items-center text-xs relative z-10 pt-2.5 border-t border-white/[0.04]">
                        {active ? (
                          <>
                            <span className="text-[11px] text-zinc-500 font-sans">
                              {hasSynergy ? '金色阵纹共鸣 · 永久护持洞天' : '已融合法器核心 · 永久护持洞天'}
                            </span>
                            <span className={`text-[11px] font-sans font-medium flex items-center gap-1 px-2.5 py-0.5 rounded border ${
                              hasSynergy
                                ? 'text-amber-200 bg-amber-500/15 border-amber-400/40 shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                                : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full animate-ping ${hasSynergy ? 'bg-amber-300' : 'bg-emerald-400'}`}></span>
                              {hasSynergy ? '连携金辉盛放' : '大阵威能盛放中'}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-xs text-zinc-400 italic tabular-nums">
                              需 {matName}: <span className={ownedMat >= matQty ? 'text-zinc-200' : 'text-rose-400'}>{ownedMat}</span>/{matQty}
                            </span>
                            <button
                              onClick={() => setupFormation(form)}
                              className="h-8 px-3.5 border border-purple-500/30 text-[#c4b5fd] hover:text-white rounded-lg hover:bg-purple-500/20 active:scale-95 text-xs font-sans transition-all flex items-center gap-1 shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>筑阵：灵石</span>
                              <span className="font-bold text-amber-300 tabular-nums">{form.cost}</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
