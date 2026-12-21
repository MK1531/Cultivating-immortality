import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flame, ShoppingBag, Scroll, User, Volume2, VolumeX, Save, Trash2, ChevronRight, ChevronLeft,
  Feather, BookOpen, Lock, Pause, RefreshCw, Hammer, Sparkles, Shield, Sword,
  ArrowLeftRight, Sprout, Zap, Crown, Globe, Settings, X
} from 'lucide-react';
import {
  Lang, tr, SKILL_EN, TRIB_WEAPON_EN, encodeSaveCode, decodeSaveCode,
  SEASON_EN, SECT_RANK_EN, realmLabel, itemName, itemDesc,
  ZONE_EN, MONSTER_EN, SECT_EN, SECT_TECH_EN, MISSION_EN, RECIPE_EN,
  CAVE_EN, PET_EN, DAO_HEART_EN, SPIRIT_ITEM_EN, ACHIEVEMENT_EN,
  RELATION_EN, FORMATION_EN, FORMATION_SYNERGY_EN, FORMATION_META_EN,
  COMPANION_DESC_EN, HEART_METHOD_EN, KARMA_PERK_EN
} from './i18n';
import {
  REALMS, ITEMS, MONSTERS, SKILLS, HEART_METHODS, MISSION_TYPES, SECTS,
  RECIPES, ARTIFACT_BLUEPRINTS, ZONES, PILL_QUALITIES, CAVE_LEVELS, PET_TYPES, FORMATIONS, FORMATION_SYNERGIES,
  TRIBULATION_REALMS, DAO_HEART, SPIRIT_ITEMS, SECT_TECHNIQUES, SECT_SHOP_ITEMS,
  PET_EVOLUTIONS, TRIBULATION_WEAPONS, ACHIEVEMENTS, KARMA_PERKS, GameState, INITIAL_STATE,
  Realm, Item, Skill, HeartMethod, Sect, Recipe, ArtifactBlueprint, Zone, SpiritItem, SectTechnique,
  MissionType, Relation, DEFAULT_RELATIONS, FormationSynergy
} from './types';
import { playSound } from './utils/audio';
import { formatCountdown, getItemDisplayMeta as getItemDisplayMetaBase } from './utils/format';
import { FORMATION_META } from './data/formationMeta';
import {
  resolvePetMeta,
  getActiveSynergies as getActiveSynergiesBase,
  getSectTechBonus as getSectTechBonusBase,
  getFormationBonus as getFormationBonusBase,
  getPetBonus as getPetBonusBase,
  getDaoHeartBonus as getDaoHeartBonusBase,
  getEnchantBonus as getEnchantBonusBase,
  getTribWeaponBonus as getTribWeaponBonusBase,
  getKarmaBonus,
  getAffixTotals,
  isGearWeakerThanEquipped,
  calcLuck as calcLuckBase,
  calcMaxHp as calcMaxHpBase,
  calcMaxSp as calcMaxSpBase,
  calcAtk as calcAtkBase,
  calcDef as calcDefBase,
  calcEff as calcEffBase,
  updateEquipmentBonuses,
  findBestGearForSlots,
  calcReincarnationKarma,
  calcOfflineGains,
  OfflineGainsResult,
} from './game/stats';
import { getRootMeta, rollSpiritualRoot, rootTierLabel } from './data/roots';
import { rollItemAffixes } from './data/affixes';
import { EXPEDITION_ROUTES, ExpeditionRoute } from './data/expeditions';
import { AuctionLot } from './data/auction';
import { EncounterEvent, EncounterChoice, pickRandomEncounter } from './data/encounters';
import { OfflineModal } from './components/OfflineModal';
import { ReincarnationModal } from './components/ReincarnationModal';
import { TowerPanel } from './components/TowerPanel';
import { BackupModal } from './components/BackupModal';
import { InventoryModal } from './components/InventoryModal';
import { ShopModal } from './components/ShopModal';
import { CaveModal } from './components/CaveModal';
import { SectShopModal } from './components/SectShopModal';
import { EncounterModal } from './components/EncounterModal';
import { ReforgePanel } from './components/ReforgePanel';
import { PetExpeditionPanel } from './components/PetExpeditionPanel';
import { PWAInstallMenuButton, OfflineIndicator } from './components/PWAInstallButton';

interface ActiveBattle {
  name: string;
  isBoss: boolean;
  isTower?: boolean;
  towerFloor?: number;
  zoneIdx: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  stoneReward: number;
  cultReward: number;
  lootId?: string;
  round: number;
  shieldTurns: number;
  battleLog: { text: string; tone: 'player' | 'enemy' | 'heal' | 'gold' | 'info' }[];
}

let nextUid = 1;
const getNextUid = () => nextUid++;

export default function App() {
  const [S, setS] = useState<GameState>(() => {
    try {
      const saved = localStorage.getItem('xiuxian_save');
      const parsed: GameState = saved ? { ...INITIAL_STATE, ...JSON.parse(saved) } : { ...INITIAL_STATE };
      if (!parsed.spiritualRoot) {
        parsed.spiritualRoot = rollSpiritualRoot(parsed.reincarnations || 0);
      }
      return parsed;
    } catch {
      return { ...INITIAL_STATE, spiritualRoot: rollSpiritualRoot(0) };
    }
  });

  const [activeTab, setActiveTab] = useState<'cultivate' | 'sect' | 'alchemy' | 'artifacts' | 'adventure' | 'dao' | 'achievements' | 'companions'>('cultivate');
  const [sectSubTab, setSectSubTab] = useState<'overview' | 'missions' | 'techs'>('overview');
  const [artifactSubTab, setArtifactSubTab] = useState<'forge' | 'enchant' | 'reforge' | 'tribulation'>('forge');
  const [companionSubTab, setCompanionSubTab] = useState<'relations' | 'pets'>('relations');
  const [adventureSubTab, setAdventureSubTab] = useState<'zones' | 'tower'>('zones');
  const [offlineGains, setOfflineGains] = useState<OfflineGainsResult | null>(null);
  const [activeEncounter, setActiveEncounter] = useState<EncounterEvent | null>(null);
  const [showReincModal, setShowReincModal] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [logFilter, setLogFilter] = useState<'all' | 'combat' | 'loot' | 'system'>('all');
  const settingsRef = useRef<HTMLDivElement>(null);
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
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem('xiuxian_lang') === 'en' ? 'en' : 'zh';
    } catch {
      return 'zh';
    }
  });
  const [activeBattle, setActiveBattle] = useState<ActiveBattle | null>(null);
  const [autoBattle, setAutoBattle] = useState(false);
  const [battleFx, setBattleFx] = useState<'none' | 'enemyHit' | 'playerHit' | 'heal' | 'crit'>('none');
  const [tribState, setTribState] = useState<{
    targetRealm: number;
    wave: number;
    totalWaves: number;
    mitigationTurns: number;
    waveLog: string[];
  } | null>(null);
  const [tribShake, setTribShake] = useState(false);
  const [exportCode, setExportCode] = useState('');
  const [importCode, setImportCode] = useState('');
  const [backupMsg, setBackupMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [copiedBackup, setCopiedBackup] = useState(false);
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

  // Auto-save with lastActiveAt timestamp
  useEffect(() => {
    try {
      localStorage.setItem('xiuxian_save', JSON.stringify({ ...S, lastActiveAt: Date.now() }));
    } catch {
      // Storage error
    }
  }, [S]);

  // Persist lastActiveAt on visibilitychange / unload & auto-claim offline progress once on mount
  const offlineCheckedRef = useRef(false);
  useEffect(() => {
    const stampSave = () => {
      try {
        localStorage.setItem('xiuxian_save', JSON.stringify({ ...SRef.current, lastActiveAt: Date.now() }));
      } catch {
        // Storage error
      }
    };
    const onVis = () => {
      if (document.hidden) stampSave();
    };
    window.addEventListener('beforeunload', stampSave);
    document.addEventListener('visibilitychange', onVis);

    if (!offlineCheckedRef.current) {
      offlineCheckedRef.current = true;
      const last = SRef.current.lastActiveAt;
      if (typeof last === 'number' && last > 0) {
        const elapsed = Date.now() - last;
        const gains = calcOfflineGains(SRef.current, elapsed);
        if (gains) {
          setS(prev => {
            const nextInv = prev.inv.map(i => ({ ...i }));
            if (gains.herbs > 0) {
              const ex = nextInv.find(i => i.id === 'herb');
              if (ex) ex.qty += gains.herbs;
              else nextInv.push({ id: 'herb', qty: gains.herbs });
            }
            return {
              ...prev,
              cult: prev.cult + gains.cult,
              stones: prev.stones + gains.stones,
              totalStones: prev.totalStones + gains.stones,
              inv: nextInv,
              lastActiveAt: Date.now(),
            };
          });
          setOfflineGains(gains);
        }
      }
    }

    return () => {
      window.removeEventListener('beforeunload', stampSave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // Close settings popover when clicking outside
  useEffect(() => {
    if (!showSettingsMenu) return;
    const onDown = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setShowSettingsMenu(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [showSettingsMenu]);

  // Keyboard shortcuts: Esc closes modal/menu, Space triggers meditation when idle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        if (showResetConfirm) {
          e.preventDefault();
          setShowResetConfirm(false);
        } else if (showSettingsMenu) {
          e.preventDefault();
          setShowSettingsMenu(false);
        } else if (offlineGains) {
          e.preventDefault();
          setOfflineGains(null);
        } else if (activeEncounter) {
          e.preventDefault();
          setActiveEncounter(null);
        } else if (showReincModal) {
          e.preventDefault();
          setShowReincModal(false);
        } else if (activeModal && activeModal !== 'tribulation') {
          e.preventDefault();
          setActiveModal(null);
        }
      } else if (e.code === 'Space' && !activeModal && !showReincModal && !offlineGains && !showResetConfirm && !activeEncounter) {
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
  const activePetType = resolvePetMeta(S.activePet);

  // State-bound wrappers over pure helpers in ./game/stats
  const getActiveSynergies = (activeFormations: string[] = S.activeFormations): FormationSynergy[] =>
    getActiveSynergiesBase(activeFormations);
  const getSectTechBonus = (state = S): Partial<SectTechnique> => getSectTechBonusBase(state);
  const getFormationBonus = (state = S) => getFormationBonusBase(state);
  const getPetBonus = (state = S) => getPetBonusBase(state);
  const getDaoHeartBonus = (state = S) => getDaoHeartBonusBase(state);
  const getEnchantBonus = (state = S) => getEnchantBonusBase(state);
  const getTribWeaponBonus = (state = S) => getTribWeaponBonusBase(state);
  const calcLuck = (state = S) => calcLuckBase(state);
  const calcMaxHp = (state = S) => calcMaxHpBase(state);
  const calcMaxSp = (state = S) => calcMaxSpBase(state);
  const calcAtk = (state = S) => calcAtkBase(state);
  const calcDef = (state = S) => calcDefBase(state);
  const calcEff = (state = S) => calcEffBase(state);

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
      
      const nextGardenTurns =
        stateUpdateObj.gardenTurnsLeft !== undefined
          ? stateUpdateObj.gardenTurnsLeft
          : prev.gardenPlot === 2
            ? Math.max(0, (prev.gardenTurnsLeft ?? 0) - 1)
            : prev.gardenTurnsLeft;

      const updated = {
        ...prev,
        ...stateUpdateObj,
        season,
        year,
        turn: prev.turn + 1,
        gardenTurnsLeft: nextGardenTurns,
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
      addLog(tr(lang, '已窥天机，达羽化登仙圣界，无可突破。', 'Already reached Ascension!'), 'gold');
      return;
    }
    if (S.cult < rNext.cult) {
      addLog(
        tr(lang, `灵能不足以突破天阙禁锢！需要修为 ${S.cult}/${rNext.cult}`, `Insufficient cultivation! Needs ${S.cult}/${rNext.cult}.`),
        'danger'
      );
      return;
    }
    const targetRealm = S.realm + 1;
    if (TRIBULATION_REALMS.includes(targetRealm)) {
      const totalWaves = targetRealm >= 15 ? 5 : 3;
      setTribState({
        targetRealm,
        wave: 1,
        totalWaves,
        mitigationTurns: 0,
        waveLog: [
          tr(
            lang,
            `⚡ 九天劫云汇聚！冲击【${rNext.name}】需硬抗 ${totalWaves} 道雷劫！`,
            `⚡ Tribulation clouds gather! Survive ${totalWaves} lightning waves to reach [${realmLabel(lang, targetRealm, rNext.name)}]!`
          ),
        ],
      });
      setActiveModal('tribulation');
      return;
    }
    setActiveModal('breakthrough');
  };

  const confirmBreakthrough = () => {
    if (!rNext) return;
    const isAutumn = S.season === 3;
    const twBonus = getTribWeaponBonus().btBonus;
    let chance = rNext.baseChance + S.wit * 0.012 + S.btBoost + twBonus;
    if (isAutumn) chance += 0.03;
    chance = Math.min(0.96, chance);

    if (Math.random() < chance) {
      playSound('breakthrough', isMuted);
      addLog(
        tr(
          lang,
          `✦✦✦ 天门雷劫退去！恭喜你顺利突破至【${rNext.name}】！ ✦✦✦`,
          `✦✦✦ Breakthrough succeeded! Reached [${realmLabel(lang, S.realm + 1, rNext.name)}]! ✦✦✦`
        ),
        'success'
      );

      if (S.realm + 1 === 6) {
        addLog(
          tr(
            lang,
            '✦ 筑基大道已成！已在【打坐纳灵】下方解锁【自动打坐】开关！',
            '✦ Foundation achieved! Auto-Meditate unlocked below Meditate!'
          ),
          'dao'
        );
      }

      setS(prev => {
        const nextState = { ...prev, realm: prev.realm + 1, cult: 0, btBoost: 0 };
        return {
          ...nextState,
          hp: calcMaxHp(nextState),
          sp: calcMaxSp(nextState),
        };
      });
    } else {
      playSound('fail', isMuted);
      const loss = Math.floor(S.cult * 0.5);
      addLog(
        tr(
          lang,
          `突破失败...精气紊乱入魔，修为折损 -${loss}，气血受损。`,
          `Breakthrough failed... Lost -${loss} cultivation and took damage.`
        ),
        'danger'
      );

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

  const resolveTribulationWave = (mode: 'endure' | 'shield' | 'pill') => {
    if (!tribState) return;
    const targetRealmObj = REALMS[tribState.targetRealm];
    if (!targetRealmObj) return;

    const maxHp = calcMaxHp();
    const myDef = calcDef();
    const twBonus = getTribWeaponBonus().btBonus;
    let nextHp = S.hp;
    let nextSp = S.sp;
    let nextInv = [...S.inv];
    let nextMit = tribState.mitigationTurns;
    let waveReduction = 1;
    let logPrefix = '';

    if (mode === 'shield') {
      if (nextSp < 20) {
        addLog(tr(lang, '灵力不足 20，无法祭出金钟抗雷！', 'Need 20 SP for Golden Bell!'), 'danger');
        return;
      }
      nextSp -= 20;
      nextMit = Math.max(nextMit, 1);
      waveReduction = 0.5;
      logPrefix = tr(lang, '祭起金钟护体，', 'Raised Golden Bell, ');
    } else if (mode === 'pill') {
      const pillIdx = nextInv.findIndex(i => i.id === 'pill_trib' && i.qty > 0);
      if (pillIdx === -1) {
        addLog(tr(lang, '暂无【渡劫丹】可用！', 'No Tribulation Pill in bag!'), 'danger');
        return;
      }
      nextInv = nextInv
        .map(i => (i.id === 'pill_trib' ? { ...i, qty: i.qty - 1 } : { ...i }))
        .filter(i => i.qty > 0);
      nextHp = Math.min(maxHp, nextHp + Math.floor(maxHp * 0.28));
      waveReduction = 0.35;
      logPrefix = tr(lang, '服下渡劫丹，', 'Used Tribulation Pill, ');
    } else if (nextMit > 0) {
      waveReduction = 0.65;
      nextMit -= 1;
    }

    const baseBolt = maxHp * (0.20 + tribState.wave * 0.06);
    const mitigation = Math.max(0.28, 1 - Math.min(0.45, myDef / (myDef + 260)) - twBonus * 2);
    const dmg = Math.max(8, Math.floor(baseBolt * mitigation * waveReduction * (0.9 + Math.random() * 0.2)));
    nextHp = Math.max(0, nextHp - dmg);

    setTribShake(true);
    setTimeout(() => setTribShake(false), 380);

    const waveLine = tr(
      lang,
      `第 ${tribState.wave}/${tribState.totalWaves} 道雷劫劈落！${logPrefix}承受 ${dmg} 雷伤。`,
      `Wave ${tribState.wave}/${tribState.totalWaves}: ${logPrefix}took ${dmg} lightning DMG.`
    );

    if (nextHp <= 0) {
      playSound('fail', isMuted);
      const loss = Math.floor(S.cult * 0.45);
      addLog(
        tr(
          lang,
          `⚡ 雷劫难当！渡劫失败，修为折损 -${loss}，侥幸保住残躯。`,
          `⚡ Overwhelmed by tribulation! Lost -${loss} cultivation.`
        ),
        'danger'
      );
      setS(prev => ({
        ...prev,
        inv: nextInv,
        cult: Math.max(0, prev.cult - loss),
        btBoost: 0,
        hp: Math.max(10, Math.floor(maxHp * 0.25)),
        sp: nextSp,
      }));
      setTribState(null);
      setActiveModal(null);
      advanceTime({});
      return;
    }

    if (tribState.wave >= tribState.totalWaves) {
      playSound('breakthrough', isMuted);
      addLog(
        tr(
          lang,
          `✦✦✦ 硬抗 ${tribState.totalWaves} 道天雷！成功渡劫突破至【${targetRealmObj.name}】！ ✦✦✦`,
          `✦✦✦ Survived ${tribState.totalWaves} waves! Ascended to [${realmLabel(lang, tribState.targetRealm, targetRealmObj.name)}]! ✦✦✦`
        ),
        'success'
      );
      if (tribState.targetRealm === 6) {
        addLog(
          tr(
            lang,
            '✦ 筑基大道已成！已在【打坐纳灵】下方解锁【自动打坐】开关！',
            '✦ Foundation achieved! Auto-Meditate unlocked below Meditate!'
          ),
          'dao'
        );
      }
      setS(prev => {
        const nextState = {
          ...prev,
          inv: nextInv,
          realm: tribState.targetRealm,
          cult: 0,
          btBoost: 0,
        };
        return {
          ...nextState,
          hp: calcMaxHp(nextState),
          sp: calcMaxSp(nextState),
        };
      });
      setTribState(null);
      setActiveModal(null);
      advanceTime({});
      return;
    }

    playSound('battle', isMuted);
    setS(prev => ({ ...prev, inv: nextInv, hp: nextHp, sp: nextSp }));
    setTribState(prev =>
      prev
        ? {
            ...prev,
            wave: prev.wave + 1,
            mitigationTurns: nextMit,
            waveLog: [...prev.waveLog, waveLine].slice(-5),
          }
        : null
    );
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
    if (activeBattle) {
      addLog(tr(lang, '当前正处于交战之中，请先决出胜负或撤离！', 'Finish the current battle or flee first!'), 'system');
      return;
    }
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
    let nextInv = S.inv.map(i => ({ ...i }));
    let stoneGain = 0;
    let cultGain = 0;
    let nextFloor = S.zoneFloor;

    addLog(`探行【${zone.name}】第 ${currentFloor} 层...`, 'info');

    const formBonus = getFormationBonus();
    const sectTech = getSectTechBonus();
    const expMult = 1 + (formBonus.battleExp || 0);
    const lootBoost = (formBonus.loot || 0) + (S.sect === 'beast' ? 0.1 : 0);

    if (currentFloor >= zone.floors) {
      // Launch Turn-Based Boss Battle
      playSound('battle', isMuted);
      const boss = zone.boss;
      setActiveBattle({
        name: boss.name,
        isBoss: true,
        zoneIdx: S.curZone,
        maxHp: boss.hp,
        hp: boss.hp,
        atk: boss.atk,
        def: boss.def,
        stoneReward: Math.floor(boss.stoneReward * (1 + lootBoost * 0.4)),
        cultReward: Math.floor(boss.cultReward * expMult),
        lootId: boss.loot,
        round: 1,
        shieldTurns: 0,
        battleLog: [
          {
            text: tr(
              lang,
              `镇域首领【${boss.name}】现身！请施展功法迎战。`,
              `Zone Boss [${boss.name}] appeared! Cast your skills to win.`
            ),
            tone: 'enemy',
          },
        ],
      });
      addLog(`⚔ 遭遇镇域首领【${boss.name}】！进入回合交战。`, 'combat');
      return;
    }

    // Branching random encounter event (~20% on non-boss floors)
    if (Math.random() < 0.20) {
      const ev = pickRandomEncounter();
      setActiveEncounter(ev);
      advanceTime({
        zoneFloor: nextFloor + 1,
        exploreEnergy: S.exploreEnergy - 15,
      });
      addLog(
        tr(lang, `✧ 秘境奇遇：遭遇【${ev.titleZh}】！`, `✧ Encounter: [${ev.titleEn}]!`),
        'dao'
      );
      return;
    }

    // Standard floor exploration
    let roll = Math.random();
    if (S.activeCompanion === 'hanli' && roll >= 0.50 && roll < 0.60) {
      roll = 0.35;
    }
    const chestThreshold = 0.50 + Math.min(0.22, lootBoost * 0.45);
    if (roll < 0.28) {
      // Launch Turn-Based Monster Battle
      playSound('battle', isMuted);
      const possibleMonsters = MONSTERS.filter(m => m.zone === S.curZone);
      const mob = possibleMonsters[Math.floor(Math.random() * possibleMonsters.length)] || MONSTERS[0];
      const scaledHp = Math.floor(mob.hp * (1 + S.realm * 0.12));
      const scaledAtk = Math.floor(mob.atk * (1 + S.realm * 0.08));
      const scaledDef = Math.floor(mob.def * (1 + S.realm * 0.06));
      const stoneEst = Math.floor((mob.stone[0] + Math.random() * (mob.stone[1] - mob.stone[0])) * (1 + lootBoost * 0.4 + S.realm * 0.08));
      const cultEst = Math.floor(mob.cult * 1.5 * expMult);

      setActiveBattle({
        name: mob.name,
        isBoss: false,
        zoneIdx: S.curZone,
        maxHp: scaledHp,
        hp: scaledHp,
        atk: scaledAtk,
        def: scaledDef,
        stoneReward: stoneEst,
        cultReward: cultEst,
        round: 1,
        shieldTurns: 0,
        battleLog: [
          {
            text: tr(
              lang,
              `遭遇【${mob.name}】，请选择普攻或施展功法！`,
              `Encountered [${mob.name}]. Attack or cast a combat skill!`
            ),
            tone: 'info',
          },
        ],
      });
      addLog(`⚔ 遭遇妖魔【${mob.name}】！进入回合交战。`, 'combat');
      return;
    } else if (roll < chestThreshold) {
      const lootList = zone.loot;
      const itemPick = lootList[Math.floor(Math.random() * lootList.length)] || lootList[0];
      const itemDef = ITEMS.find(x => x.id === itemPick.id);
      const autoSellRate = S.activeCompanion === 'ziling' ? 0.75 : 0.6;
      const autoSold = Boolean(S.autoSellWeakGear && itemDef && isGearWeakerThanEquipped(S, itemDef.id));
      let sellGain = 0;
      if (autoSold && itemDef) {
        sellGain = Math.max(1, Math.floor(itemDef.price * autoSellRate));
        addLog(
          tr(
            lang,
            `✦ 揭开暗盒获【${itemPick.name}】，已自动折售弱装 +${sellGain} 灵石。`,
            `✦ Found [${itemName(lang, itemPick.id, itemPick.name)}], auto-sold weak gear for +${sellGain} stones.`
          ),
          'gold'
        );
      } else {
        const existing = nextInv.find(x => x.id === itemPick.id);
        if (existing) existing.qty++;
        else nextInv.push({ id: itemPick.id, qty: 1 });
        addLog(`✦ 福至心灵，于青藓暗盒揭开【${itemPick.name}】×1，附带散落灵石 +${Math.floor((20 + S.realm * 10 + Math.random() * 35) * (1 + lootBoost * 0.3))}。`, 'gold');
        addFloat(itemPick.name, '#fbbf24');
      }
      stoneGain = Math.floor((20 + S.realm * 10 + Math.random() * 35) * (1 + lootBoost * 0.3)) + sellGain;
      nextFloor++;
    } else {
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

  const performBattleAction = (actionId: string) => {
    if (!activeBattle) return;
    const maxHp = calcMaxHp();
    const maxSp = calcMaxSp();
    const myAtk = calcAtk();
    const myDef = calcDef();
    const formBonus = getFormationBonus();
    const petBonus = getPetBonus();
    const dh = getDaoHeartBonus();
    const sectTech = getSectTechBonus();
    const affix = getAffixTotals(S);
    const critTechBonus = sectTech.effect === 'crit' && sectTech.val ? sectTech.val * 100 : 0;
    const critChance = ((formBonus.crit || 0) + critTechBonus + affix.crit) / 100 + (dh.critChance || 0);
    const dodgeChance = Math.min(0.45, (formBonus.dodge || 0) / 100 + (petBonus.dodge || 0) + (dh.dodgeBonus || 0));
    const effectiveEnemyDef = activeBattle.def * Math.max(0.2, 1 - affix.pierce / 100);
    const spCostMult = Math.max(0.5, 1 + (dh.spCostBonus || 0));
    const regenPct = (formBonus.regen || 0) + (S.heartMethods.some(h => h.id === 'hm_life') ? 0.05 : 0);
    const spRegenBonus = (formBonus.spRegen || 0) + (petBonus.spRegen || 0) + (dh.spRegenBonus || 0);

    let nextEnemyHp = activeBattle.hp;
    let nextPlayerHp = S.hp;
    let nextPlayerSp = S.sp;
    let nextShieldTurns = activeBattle.shieldTurns;
    const newEntries: ActiveBattle['battleLog'] = [];

    if (actionId === 'basic') {
      playSound('battle', isMuted);
      const isCrit = Math.random() < critChance;
      const rawDmg = Math.max(4, myAtk - effectiveEnemyDef * 0.35);
      const dmg = Math.floor(rawDmg * (isCrit ? 1.55 : 1) * (0.92 + Math.random() * 0.16));
      nextEnemyHp = Math.max(0, nextEnemyHp - dmg);
      let lsMsg = '';
      if (affix.lifesteal > 0) {
        const healAmt = Math.max(1, Math.floor(dmg * (affix.lifesteal / 100)));
        nextPlayerHp = Math.min(maxHp, nextPlayerHp + healAmt);
        lsMsg = tr(lang, `，吸血 +${healAmt}`, `, +${healAmt} HP`);
      }
      const spBack = Math.min(maxSp - nextPlayerSp, 8);
      nextPlayerSp = Math.min(maxSp, nextPlayerSp + 8);
      newEntries.push({
        text: tr(
          lang,
          `普攻命中${isCrit ? '（暴击！）' : ''}，造成 ${dmg} 伤害${lsMsg}${spBack > 0 ? `，回灵 +${spBack}` : ''}。`,
          `Basic attack${isCrit ? ' (CRIT!)' : ''} dealt ${dmg} DMG${lsMsg}${spBack > 0 ? `, +${spBack} SP` : ''}.`
        ),
        tone: 'player',
      });
    } else {
      const sk = SKILLS.find(x => x.id === actionId);
      if (!sk) return;
      const unlocked = S.realm >= sk.minRealm || S.skills.includes(sk.id);
      if (!unlocked) return;
      const cost = Math.max(1, Math.floor(sk.spCost * spCostMult));
      if (nextPlayerSp < cost) {
        addLog(tr(lang, `灵力不足！施展【${sk.name}】需 ${cost} 灵力。`, `Not enough SP! [${SKILL_EN[sk.id]?.name || sk.name}] needs ${cost} SP.`), 'danger');
        return;
      }
      nextPlayerSp -= cost;
      const lv = S.skillLv?.[sk.id] || 1;
      const lvMult = 1 + (lv - 1) * 0.18;
      const skLabel = lang === 'en' ? (SKILL_EN[sk.id]?.name || sk.name) : sk.name;

      if (sk.healPct) {
        playSound('meditate', isMuted);
        const healAmt = Math.floor(maxHp * sk.healPct * lvMult);
        nextPlayerHp = Math.min(maxHp, nextPlayerHp + healAmt);
        newEntries.push({
          text: tr(lang, `施展【${skLabel}】，气血回复 +${healAmt}！`, `Cast [${skLabel}], healed +${healAmt} HP!`),
          tone: 'heal',
        });
      } else if (sk.shield) {
        playSound('meditate', isMuted);
        nextShieldTurns = 2 + (lv >= 4 ? 1 : 0);
        newEntries.push({
          text: tr(lang, `祭出【${skLabel}】，金光护体 ${nextShieldTurns} 回合（减伤45%）！`, `Cast [${skLabel}], Shield active for ${nextShieldTurns} turns (-45% DMG)!`),
          tone: 'heal',
        });
      } else if (sk.trueDmg) {
        playSound('breakthrough', isMuted);
        const isCrit = Math.random() < critChance;
        const dmg = Math.floor((sk.trueDmg * lvMult + myAtk * 0.9) * (isCrit ? 1.45 : 1));
        nextEnemyHp = Math.max(0, nextEnemyHp - dmg);
        newEntries.push({
          text: tr(lang, `施展【${skLabel}】${isCrit ? '（暴击！）' : ''}，无视防御造成 ${dmg} 真实伤害！`, `Cast [${skLabel}]${isCrit ? ' (CRIT!)' : ''}, dealt ${dmg} true DMG!`),
          tone: 'gold',
        });
      } else {
        playSound('battle', isMuted);
        let elemMult = 1;
        if (sk.id === 'fire') {
          if (S.heartMethods.some(h => h.id === 'hm_blaze')) elemMult += 0.2;
          if (petBonus.fireDmgPet) elemMult += petBonus.fireDmgPet;
        } else if (sk.id === 'ice' && S.heartMethods.some(h => h.id === 'hm_frost')) {
          elemMult += 0.2;
        } else if (sk.id === 'thunder' && S.heartMethods.some(h => h.id === 'hm_violet')) {
          elemMult += 0.25;
        }
        const isCrit = Math.random() < critChance;
        const baseDmg = Math.max(6, myAtk * (sk.dmgMult || 1.4) * lvMult * elemMult - effectiveEnemyDef * 0.25);
        const dmg = Math.floor(baseDmg * (isCrit ? 1.5 : 1) * (0.94 + Math.random() * 0.14));
        nextEnemyHp = Math.max(0, nextEnemyHp - dmg);

        let drainMsg = '';
        const totalDrain = (sk.drainPct || 0) + affix.lifesteal / 100;
        if (totalDrain > 0) {
          const healAmt = Math.max(1, Math.floor(dmg * totalDrain));
          nextPlayerHp = Math.min(maxHp, nextPlayerHp + healAmt);
          drainMsg = tr(lang, `，吸血 +${healAmt}`, `, drained +${healAmt} HP`);
        }
        newEntries.push({
          text: tr(lang, `施展【${skLabel}】${isCrit ? '（暴击！）' : ''}，造成 ${dmg} 伤害${drainMsg}！`, `Cast [${skLabel}]${isCrit ? ' (CRIT!)' : ''}, dealt ${dmg} DMG${drainMsg}!`),
          tone: 'player',
        });
      }
    }

    // Check Victory
    if (nextEnemyHp <= 0) {
      playSound('loot', isMuted);
      const cultGain = addCultivation(activeBattle.cultReward);
      let nextInv = S.inv.map(i => ({ ...i }));
      let unlockedDone = [...S.achieved];
      let nextFloor = S.zoneFloor + 1;
      let nextZone = S.curZone;

      if (activeBattle.isTower) {
        const clearedFloor = activeBattle.towerFloor || S.towerFloor || 1;
        const nextTowerFloor = clearedFloor + 1;
        const nextBest = Math.max(S.towerBestFloor || 0, clearedFloor);
        let karmaGain = 0;
        if (activeBattle.isBoss) {
          karmaGain = 1;
          const orePool = ['ore_cold_iron', 'ore_star_silver', 'ore_flame_gold', 'ore_void_jade'];
          const oreId = orePool[Math.min(orePool.length - 1, Math.floor(clearedFloor / 10))];
          const ex = nextInv.find(i => i.id === oreId);
          if (ex) ex.qty += 2;
          else nextInv.push({ id: oreId, qty: 2 });
          const oreName = itemName(lang, oreId, ITEMS.find(x => x.id === oreId)?.name || oreId);
          addLog(
            tr(
              lang,
              `✦ 镇压妖塔第 ${clearedFloor} 层首领！获因果功德 +1、【${oreName}】×2，灵石 +${activeBattle.stoneReward}！`,
              `✦ Cleared Demon Tower Floor ${clearedFloor} Boss! +1 Karma, ${oreName}×2, +${activeBattle.stoneReward} stones!`
            ),
            'gold'
          );
          addFloat(`+1 ${tr(lang, '功德', 'Karma')}`, '#fbbf24');
        } else {
          addLog(
            tr(
              lang,
              `⚔ 闯过无尽妖塔第 ${clearedFloor} 层！灵石 +${activeBattle.stoneReward}，修为 +${cultGain}。`,
              `⚔ Cleared Demon Tower Floor ${clearedFloor}! +${activeBattle.stoneReward} stones, +${cultGain} cult.`
            ),
            'combat'
          );
        }
        setAutoBattle(false);
        setBattleFx('none');
        setActiveBattle(null);
        advanceTime({
          hp: Math.min(maxHp, nextPlayerHp),
          sp: Math.min(maxSp, nextPlayerSp),
          stones: S.stones + activeBattle.stoneReward,
          totalStones: S.totalStones + activeBattle.stoneReward,
          cult: S.cult + cultGain,
          inv: nextInv,
          towerFloor: nextTowerFloor,
          towerBestFloor: nextBest,
          karma: (S.karma || 0) + karmaGain,
          battleWins: S.battleWins + 1,
          totalBattles: S.totalBattles + 1,
        });
        return;
      }

      let bossSellGain = 0;
      if (activeBattle.isBoss) {
        if (activeBattle.lootId) {
          const lootDef = ITEMS.find(x => x.id === activeBattle.lootId);
          const autoSellRate = S.activeCompanion === 'ziling' ? 0.75 : 0.6;
          if (S.autoSellWeakGear && lootDef && isGearWeakerThanEquipped(S, lootDef.id)) {
            bossSellGain = Math.max(1, Math.floor(lootDef.price * autoSellRate));
            addLog(
              tr(lang, `✦ 首领掉落【${lootDef.name}】较弱，已自动售出 +${bossSellGain} 灵石。`, `✦ Boss loot [${itemName(lang, lootDef.id, lootDef.name)}] auto-sold for +${bossSellGain} stones.`),
              'gold'
            );
          } else {
            const ex = nextInv.find(i => i.id === activeBattle.lootId);
            if (ex) ex.qty++;
            else nextInv.push({ id: activeBattle.lootId, qty: 1 });
            const lootName = lootDef?.name || activeBattle.lootId;
            addLog(`✦ 拾取首领至宝：【${lootName}】×1！`, 'gold');
          }
        }
        if (!unlockedDone.includes(`zone_${activeBattle.zoneIdx}`)) {
          unlockedDone.push(`zone_${activeBattle.zoneIdx}`);
        }
        addLog(`⚔ 斩杀镇域首领【${activeBattle.name}】！灵石 +${activeBattle.stoneReward}，修为 +${cultGain}。`, 'success');
        nextFloor = 0;
        nextZone = -1;
      } else {
        addLog(`⚔ 击败【${activeBattle.name}】！灵石 +${activeBattle.stoneReward}，修为 +${cultGain}。`, 'combat');
      }

      if (nextZone === -1 || Math.max(0, S.exploreEnergy - 15) < 15) {
        setAutoBattle(false);
      }
      setBattleFx('none');
      setActiveBattle(null);
      advanceTime({
        hp: Math.min(maxHp, nextPlayerHp),
        sp: Math.min(maxSp, nextPlayerSp),
        stones: S.stones + activeBattle.stoneReward + bossSellGain,
        totalStones: S.totalStones + activeBattle.stoneReward + bossSellGain,
        cult: S.cult + cultGain,
        inv: nextInv,
        zoneFloor: nextFloor,
        curZone: nextZone,
        achieved: unlockedDone,
        battleWins: S.battleWins + 1,
        totalBattles: S.totalBattles + 1,
        exploreEnergy: Math.max(0, S.exploreEnergy - 15),
        zonesCleared: unlockedDone.filter(x => x.startsWith('zone_')).length,
      });
      return;
    }

    // Enemy Turn
    const dodged = Math.random() < dodgeChance;
    if (dodged) {
      newEntries.push({
        text: tr(lang, `身化流影，灵巧闪避了【${activeBattle.name}】的攻势！`, `Dodged [${activeBattle.name}]'s attack!`),
        tone: 'heal',
      });
    } else {
      const rawEnemyDmg = Math.max(2, activeBattle.atk * (activeBattle.isBoss ? 1.15 : 1) - myDef * 0.38);
      const mitigated = nextShieldTurns > 0 ? Math.floor(rawEnemyDmg * 0.55) : Math.floor(rawEnemyDmg);
      const finalEnemyDmg = Math.max(1, Math.floor(mitigated * (0.9 + Math.random() * 0.2)));
      nextPlayerHp = Math.max(0, nextPlayerHp - finalEnemyDmg);
      newEntries.push({
        text: tr(
          lang,
          `【${activeBattle.name}】反击，造成 ${finalEnemyDmg} 伤害${nextShieldTurns > 0 ? '（护盾减免）' : ''}。`,
          `[${activeBattle.name}] struck back for ${finalEnemyDmg} DMG${nextShieldTurns > 0 ? ' (Shielded)' : ''}.`
        ),
        tone: 'enemy',
      });
    }

    if (nextShieldTurns > 0) nextShieldTurns -= 1;

    // Passive Regen
    if (nextPlayerHp > 0 && regenPct > 0) {
      const healTick = Math.max(1, Math.floor(maxHp * regenPct));
      nextPlayerHp = Math.min(maxHp, nextPlayerHp + healTick);
    }
    if (spRegenBonus > 0) {
      nextPlayerSp = Math.min(maxSp, nextPlayerSp + Math.max(1, Math.floor(maxSp * spRegenBonus * 0.2)));
    }

    // Check Defeat
    if (nextPlayerHp <= 0) {
      playSound('fail', isMuted);
      addLog(
        activeBattle.isTower
          ? tr(lang, `妖塔第 ${activeBattle.towerFloor || 1} 层不敌【${activeBattle.name}】，暂且退回疗伤。`, `Defeated on Tower Floor ${activeBattle.towerFloor || 1} by [${activeBattle.name}].`)
          : `不敌【${activeBattle.name}】，重伤遁逃回洞府！`,
        'danger'
      );
      setBattleFx('none');
      setAutoBattle(false);
      setActiveBattle(null);
      advanceTime(
        activeBattle.isTower
          ? {
              hp: Math.max(1, Math.floor(maxHp * 0.25)),
              sp: Math.min(maxSp, nextPlayerSp),
              totalBattles: S.totalBattles + 1,
            }
          : {
              hp: Math.max(1, Math.floor(maxHp * 0.15)),
              sp: Math.min(maxSp, nextPlayerSp),
              zoneFloor: 0,
              curZone: -1,
              totalBattles: S.totalBattles + 1,
              exploreEnergy: Math.max(0, S.exploreEnergy - 15),
            }
      );
      return;
    }

    setBattleFx(newEntries.some(e => e.tone === 'enemy') ? 'playerHit' : newEntries.some(e => e.tone === 'gold') ? 'crit' : newEntries.some(e => e.tone === 'heal') ? 'heal' : 'enemyHit');
    setTimeout(() => setBattleFx('none'), 380);
    setS(prev => ({ ...prev, hp: nextPlayerHp, sp: nextPlayerSp }));
    setActiveBattle(prev =>
      prev
        ? {
            ...prev,
            hp: nextEnemyHp,
            round: prev.round + 1,
            shieldTurns: nextShieldTurns,
            battleLog: [...prev.battleLog, ...newEntries].slice(-5),
          }
        : null
    );
  };

  const useBattlePill = (pillId: string) => {
    if (!activeBattle) return;
    const item = ITEMS.find(x => x.id === pillId);
    const invItem = S.inv.find(i => i.id === pillId && i.qty > 0);
    if (!item || !invItem) return;

    const maxHp = calcMaxHp();
    const maxSp = calcMaxSp();
    const yaoyiMult = S.activeCompanion === 'yaoyi' ? 1.15 : 1.0;
    let nextHp = S.hp;
    let nextSp = S.sp;
    let msg = '';

    if (item.effect === 'heal') {
      const amt = Math.floor(item.val * yaoyiMult);
      nextHp = Math.min(maxHp, nextHp + amt);
      msg = tr(lang, `服下【${item.name}】，生命 +${amt}！`, `Used [${itemName(lang, item.id, item.name)}], +${amt} HP!`);
    } else if (item.effect === 'spHeal' || item.effect === 'spBoost') {
      const amt = Math.floor(item.val * yaoyiMult);
      nextSp = Math.min(maxSp, nextSp + amt);
      msg = tr(lang, `服下【${item.name}】，灵力 +${amt}！`, `Used [${itemName(lang, item.id, item.name)}], +${amt} SP!`);
    } else if (item.effect === 'fullHeal') {
      nextHp = maxHp;
      nextSp = maxSp;
      msg = tr(lang, `服下【${item.name}】，气血灵力尽复！`, `Used [${itemName(lang, item.id, item.name)}], HP & SP restored!`);
    } else {
      return;
    }

    const nextInv = S.inv
      .map(i => (i.id === pillId ? { ...i, qty: i.qty - 1 } : { ...i }))
      .filter(i => i.qty > 0);

    playSound('meditate', isMuted);
    setBattleFx('heal');
    setTimeout(() => setBattleFx('none'), 380);
    setS(prev => ({ ...prev, inv: nextInv, hp: nextHp, sp: nextSp }));
    setActiveBattle(prev =>
      prev
        ? { ...prev, battleLog: [...prev.battleLog, { text: msg, tone: 'heal' }].slice(-5) }
        : null
    );
  };

  const fleeBattle = () => {
    if (!activeBattle) return;
    playSound('click', isMuted);
    addLog(tr(lang, `施展遁术脱离【${activeBattle.name}】战局。`, `Fled from [${MONSTER_EN[activeBattle.name] || activeBattle.name}].`), 'system');
    setAutoBattle(false);
    setActiveBattle(null);
    advanceTime({
      exploreEnergy: Math.max(0, S.exploreEnergy - 8),
    });
  };

  // Auto-battle loop (uses fresh refs via effect deps)
  const autoBattleFnRef = useRef<() => void>(() => {});
  autoBattleFnRef.current = () => {
    if (!autoBattle) return;
    if (activeModal) return;
    if (!activeBattle) {
      if (activeTab === 'adventure' && S.curZone !== -1 && S.exploreEnergy >= 15) {
        cmdAdventure();
      } else {
        setAutoBattle(false);
      }
      return;
    }
    const maxHp = calcMaxHp();
    const maxSp = calcMaxSp();
    const hpRatio = S.hp / Math.max(1, maxHp);
    const spRatio = S.sp / Math.max(1, maxSp);

    // 1. Auto-heal with pill if low HP
    if (hpRatio < 0.35) {
      const healPill = ['herb_spirit', 'herb_adv', 'herb', 'pill_life'].find(id =>
        S.inv.some(i => i.id === id && i.qty > 0)
      );
      if (healPill) {
        useBattlePill(healPill);
        return;
      }
      const healSkill = SKILLS.find(x => x.id === 'heal');
      if (healSkill && (S.realm >= healSkill.minRealm || S.skills.includes('heal')) && S.sp >= healSkill.spCost) {
        performBattleAction('heal');
        return;
      }
    }

    // 2. Auto-SP pill if low SP
    if (spRatio < 0.2) {
      const spPill = ['pill_soul', 'pill_qi', 'pill_spirit'].find(id =>
        S.inv.some(i => i.id === id && i.qty > 0)
      );
      if (spPill) {
        useBattlePill(spPill);
        return;
      }
    }

    // 3. Shield on boss if unshielded
    const shieldSk = SKILLS.find(x => x.id === 'shield');
    if (
      activeBattle.isBoss &&
      activeBattle.shieldTurns === 0 &&
      shieldSk &&
      (S.realm >= shieldSk.minRealm || S.skills.includes('shield')) &&
      S.sp >= shieldSk.spCost
    ) {
      performBattleAction('shield');
      return;
    }

    // 4. Cast strongest unlocked attacking skill if SP allows
    const attackOrder = ['void', 'thunder', 'sword', 'ice', 'soul', 'fire'];
    for (const sid of attackOrder) {
      const sk = SKILLS.find(x => x.id === sid);
      if (!sk) continue;
      if ((S.realm >= sk.minRealm || S.skills.includes(sid)) && S.sp >= sk.spCost) {
        performBattleAction(sid);
        return;
      }
    }

    // 5. Fallback to basic strike
    performBattleAction('basic');
  };

  useEffect(() => {
    if (!autoBattle) return;
    const id = window.setTimeout(() => {
      autoBattleFnRef.current();
    }, 680);
    return () => window.clearTimeout(id);
  }, [autoBattle, activeBattle, S.hp, S.sp, S.curZone, activeModal, activeTab]);

  const evolvePet = (petId: string) => {
    const evo = PET_EVOLUTIONS.find(e => e.id === petId);
    if (!evo) return;
    const owned = S.pets.find(p => p.id === petId);
    if (!owned) return;
    if (owned.lv < evo.reqLv) {
      addLog(tr(lang, `灵宠等级不足！进阶需达到 Lv.${evo.reqLv}。`, `Pet level too low! Requires Lv.${evo.reqLv}.`), 'danger');
      return;
    }
    if (S.stones < evo.cost) {
      addLog(tr(lang, `灵石不足！进阶需要 ${evo.cost} 灵石。`, `Not enough stones! Needs ${evo.cost}.`), 'danger');
      return;
    }
    playSound('breakthrough', isMuted);
    setS(prev => ({
      ...prev,
      stones: prev.stones - evo.cost,
      pets: prev.pets.map(p => (p.id === petId ? { ...p, id: evo.next } : p)),
      activePet: prev.activePet === petId ? evo.next : prev.activePet,
      achieved: prev.achieved.includes('pet_master') ? prev.achieved : [...prev.achieved, 'pet_master'],
    }));
    addLog(`✦✦ ${tr(lang, `灵宠血脉觉醒，成功进阶为【${evo.name}】！`, `Pet evolved into [${PET_EN[evo.next]?.name || evo.name}]!`)} ✦✦`, 'gold');
    addFloat(`进阶 · ${PET_EN[evo.next]?.name || evo.name}`, '#fbbf24');
  };

  const claimAchievement = (achId: string, reward: number) => {
    const claimed = S.claimedAchievements || [];
    if (claimed.includes(achId)) return;
    playSound('loot', isMuted);
    setS(prev => ({
      ...prev,
      stones: prev.stones + reward,
      totalStones: prev.totalStones + reward,
      claimedAchievements: [...(prev.claimedAchievements || []), achId],
    }));
    addLog(tr(lang, `✦ 领取功德奖励：灵石 +${reward}！`, `✦ Claimed achievement reward: +${reward} Stones!`), 'gold');
    addFloat(`+${reward} ${tr(lang, '灵石', 'Stones')}`, '#fbbf24');
  };

  const claimAllAchievements = (items: { id: string; reward: number }[]) => {
    if (items.length === 0) return;
    const total = items.reduce((s, x) => s + x.reward, 0);
    playSound('breakthrough', isMuted);
    setS(prev => ({
      ...prev,
      stones: prev.stones + total,
      totalStones: prev.totalStones + total,
      claimedAchievements: [...new Set([...(prev.claimedAchievements || []), ...items.map(x => x.id)])],
    }));
    addLog(tr(lang, `✦ 一键领取 ${items.length} 项功德奖励：灵石 +${total}！`, `✦ Claimed ${items.length} achievements: +${total} Stones!`), 'gold');
    addFloat(`+${total} ${tr(lang, '灵石', 'Stones')}`, '#fbbf24');
  };

  const upgradeSkill = (skillId: string) => {
    const sk = SKILLS.find(x => x.id === skillId);
    if (!sk) return;
    const unlocked = S.realm >= sk.minRealm || S.skills.includes(skillId);
    if (!unlocked) {
      addLog(tr(lang, `境界不足！需达到 ${REALMS[sk.minRealm].name}。`, `Realm too low! Requires ${REALMS[sk.minRealm].name}.`), 'danger');
      return;
    }
    const curLv = S.skillLv?.[skillId] || 1;
    if (curLv >= sk.maxLevel) return;
    const cost = curLv * (220 + sk.minRealm * 70);
    if (S.stones < cost) {
      addLog(tr(lang, `灵石不足！参悟升级需要 ${cost} 灵石。`, `Not enough stones! Needs ${cost} stones.`), 'danger');
      return;
    }
    playSound('breakthrough', isMuted);
    const nextSkills = S.skills.includes(skillId) ? S.skills : [...S.skills, skillId];
    setS(prev => ({
      ...prev,
      stones: prev.stones - cost,
      skills: nextSkills,
      skillLv: { ...prev.skillLv, [skillId]: curLv + 1 },
    }));
    addLog(tr(lang, `✦ 功法精进！【${sk.name}】升至 Lv.${curLv + 1}！`, `✦ Upgraded [${SKILL_EN[sk.id]?.name || sk.name}] to Lv.${curLv + 1}!`), 'gold');
    addFloat(`${sk.name} Lv.${curLv + 1}`, '#a78bfa');
  };

  // Herb Garden (灵药园)
  const unlockGarden = () => {
    if ((S.gardenPlot || 0) >= 1) return;
    if (S.stones < 300) {
      addLog(tr(lang, '开辟灵药园需要 300 灵石。', 'Opening the Herb Garden requires 300 stones.'), 'danger');
      return;
    }
    playSound('breakthrough', isMuted);
    setS(prev => ({ ...prev, stones: prev.stones - 300, gardenPlot: 1, gardenTurnsLeft: 0 }));
    addLog(tr(lang, '✦ 洞府开辟【灵药园】成功！可播种灵草被动培育灵材。', '✦ Herb Garden unlocked! Plant seeds to harvest herbs passively.'), 'success');
  };

  const plantGarden = () => {
    if (S.gardenPlot !== 1) return;
    if (S.stones < 30) {
      addLog(tr(lang, '播种灵籽需要 30 灵石。', 'Planting seeds requires 30 stones.'), 'danger');
      return;
    }
    playSound('click', isMuted);
    setS(prev => ({ ...prev, stones: prev.stones - 30, gardenPlot: 2, gardenTurnsLeft: 6 }));
    addLog(tr(lang, '🌱 灵籽落土，预计 6 回合后成熟可采。', '🌱 Seeds planted! Ready to harvest in 6 turns.'), 'info');
  };

  const harvestGarden = () => {
    if (S.gardenPlot !== 2 || (S.gardenTurnsLeft ?? 0) > 0) return;
    playSound('loot', isMuted);
    const herbYield = 3 + S.caveLv;
    let nextInv = S.inv.map(i => ({ ...i }));
    const addToInv = (id: string, qty: number) => {
      const ex = nextInv.find(i => i.id === id);
      if (ex) ex.qty += qty;
      else nextInv.push({ id, qty });
    };
    addToInv('herb', herbYield);
    const bonusLogs: string[] = [`灵草×${herbYield}`];
    if (Math.random() < 0.45 + S.caveLv * 0.05) {
      addToInv('herb_adv', 1);
      bonusLogs.push('灵芝×1');
    }
    if (Math.random() < 0.15 + S.caveLv * 0.04) {
      addToInv('herb_spirit', 1);
      bonusLogs.push('仙灵草×1');
    }
    if (Math.random() < 0.20 + S.caveLv * 0.03) {
      addToInv('ore_cold_iron', 1);
      bonusLogs.push('寒铁矿×1');
    }
    setS(prev => ({ ...prev, inv: nextInv, gardenPlot: 1, gardenTurnsLeft: 0 }));
    addLog(`✦ 灵药园大丰收！获得：${bonusLogs.join('、')}。`, 'gold');
    addFloat(`收获 ${bonusLogs[0]}`, '#34d399');
  };

  // Tribulation Weapons (本命渡劫神兵)
  const buyTribulationWeapon = (tw: typeof TRIBULATION_WEAPONS[0]) => {
    if (S.realm < 12) {
      addLog(tr(lang, '元婴方能祭炼本命渡劫神兵！（需元婴初期）', 'Reach Nascent Soul (Realm 12) to unlock Tribulation Weapons!'), 'danger');
      return;
    }
    if (S.tribulationWeapons?.[tw.id]) {
      addLog(tr(lang, '此本命神兵已祭炼认主。', 'Already forged and bound.'), 'system');
      return;
    }
    if (S.stones < tw.price) {
      addLog(tr(lang, `灵石不足！祭炼【${tw.name}】需 ${tw.price} 灵石。`, `Not enough stones! Needs ${tw.price}.`), 'danger');
      return;
    }
    playSound('breakthrough', isMuted);
    setS(prev => ({
      ...prev,
      stones: prev.stones - tw.price,
      tribulationWeapons: { ...(prev.tribulationWeapons || {}), [tw.id]: true },
    }));
    addLog(`✦✦ 本命神兵【${tw.name}】认主！战力暴涨且破境/渡劫成功率 +3%！✦✦`, 'gold');
    addFloat(`本命 · ${tw.name}`, '#fbbf24');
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
    : S.tribulationActive || activeModal === 'breakthrough' || activeModal === 'tribulation'
    ? tr(lang, '破境试炼中已暂停', 'Paused during breakthrough')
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
          addLog(`★ 灵宠【${resolvePetMeta(p.id)?.name || p.id}】吃饱灵丸，实力突破升级至 Lv ${nextLv}！`, 'success');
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
      const petName = resolvePetMeta(petId)?.name || '神裔';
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

  // Endless Demon Tower battle starter
  const startTowerBattle = () => {
    if (activeBattle) return;
    const floor = S.towerFloor || 1;
    const isBoss = floor % 5 === 0;
    const karmaBonus = getKarmaBonus(S);
    const mobPool = MONSTERS.filter(m => m.name !== '野狼' || floor <= 5);
    const mob = mobPool[floor % mobPool.length] || MONSTERS[0];
    const nameZh = isBoss ? `妖塔镇守·${mob.name}` : mob.name;
    const hp = Math.floor((90 + floor * 38 + Math.pow(floor, 1.35) * 14) * (isBoss ? 2.1 : 1));
    const atk = Math.floor((14 + floor * 5.2 + Math.pow(floor, 1.15) * 2.2) * (isBoss ? 1.35 : 1));
    const def = Math.floor((6 + floor * 2.6) * (isBoss ? 1.3 : 1));
    const stoneReward = Math.floor((45 + floor * 26) * (isBoss ? 2.6 : 1) * karmaBonus.stoneMult);
    const cultReward = Math.floor((60 + floor * 35) * (isBoss ? 2.4 : 1));

    playSound('battle', isMuted);
    setActiveBattle({
      name: nameZh,
      isBoss,
      isTower: true,
      towerFloor: floor,
      zoneIdx: -1,
      maxHp: hp,
      hp,
      atk,
      def,
      stoneReward,
      cultReward,
      round: 1,
      shieldTurns: 0,
      battleLog: [
        {
          text: tr(
            lang,
            `踏入无尽妖塔第 ${floor} 层，遭遇${isBoss ? '首领' : ''}【${nameZh}】！`,
            `Entered Demon Tower Floor ${floor}, facing ${isBoss ? 'Boss ' : ''}[${MONSTER_EN[mob.name] || mob.name}]!`
          ),
          tone: isBoss ? 'enemy' : 'info',
        },
      ],
    });
  };

  // Reincarnation Prestige & Karma Perks
  const doReincarnate = () => {
    if (S.realm < 18) return;
    const earned = calcReincarnationKarma(S);
    const nextKarma = (S.karma || 0) + earned;
    const nextReinc = (S.reincarnations || 0) + 1;
    const startLv = S.karmaPerks?.karma_start || 0;
    const startStones = INITIAL_STATE.stones + startLv * 500;
    const startHerbs = 3 + startLv * 5;
    const nextInv = INITIAL_STATE.inv.map(i =>
      i.id === 'herb' ? { ...i, qty: startHerbs } : { ...i }
    );
    const nextRoot = rollSpiritualRoot(nextReinc);
    const nextRootMeta = getRootMeta(nextRoot);
    playSound('breakthrough', isMuted);
    setActiveBattle(null);
    setAutoBattle(false);
    setS(prev => ({
      ...INITIAL_STATE,
      inv: nextInv,
      stones: startStones,
      totalStones: startStones,
      achieved: prev.achieved,
      claimedAchievements: prev.claimedAchievements || [],
      tribulationWeapons: prev.tribulationWeapons || {},
      towerBestFloor: prev.towerBestFloor || 0,
      karmaPerks: prev.karmaPerks || {},
      karma: nextKarma,
      reincarnations: nextReinc,
      spiritualRoot: nextRoot,
      lastActiveAt: Date.now(),
    }));
    setShowReincModal(false);
    addLog(
      tr(
        lang,
        `✦ 第 ${nextReinc} 世轮回重修！觉醒【${nextRootMeta.nameZh}】（${rootTierLabel(lang, nextRoot.tier)}），因果功德 +${earned}。`,
        `✦ Reincarnated (#${nextReinc})! Awakened [${nextRootMeta.nameEn}] (${rootTierLabel(lang, nextRoot.tier)}). Earned +${earned} Karma.`
      ),
      'gold'
    );
    addFloat(`+${earned} ${tr(lang, '功德', 'Karma')}`, '#a63a2a');
  };

  const buyKarmaPerk = (perkId: string) => {
    const perk = KARMA_PERKS.find(p => p.id === perkId);
    if (!perk) return;
    const curLv = S.karmaPerks?.[perkId] || 0;
    if (curLv >= perk.maxLv) return;
    const cost = perk.baseCost + curLv * perk.costStep;
    if ((S.karma || 0) < cost) return;
    playSound('loot', isMuted);
    setS(prev => ({
      ...prev,
      karma: (prev.karma || 0) - cost,
      karmaPerks: { ...(prev.karmaPerks || {}), [perkId]: curLv + 1 },
    }));
    addLog(
      tr(
        lang,
        `✦ 参悟因果天赋【${perk.name}】升至 Lv.${curLv + 1}！`,
        `✦ Upgraded Karma Perk [${KARMA_PERK_EN[perk.id]?.name || perk.name}] to Lv.${curLv + 1}!`
      ),
      'gold'
    );
  };

  // Branching Realm Encounter Choice Handler
  const handleEncounterChoice = (choice: EncounterChoice) => {
    if (choice.costStones && S.stones < choice.costStones) return;
    const outcome = choice.resolve(S.realm, calcLuck());
    playSound(outcome.tone === 'danger' ? 'battle' : 'loot', isMuted);
    setS(prev => {
      const nextInv = prev.inv.map(x => ({ ...x }));
      const autoSellRate = prev.activeCompanion === 'ziling' ? 0.75 : 0.6;
      let bonusStones = 0;
      (outcome.items || []).forEach(({ id, qty }) => {
        const def = ITEMS.find(x => x.id === id);
        if (prev.autoSellWeakGear && def && isGearWeakerThanEquipped(prev, id)) {
          bonusStones += Math.max(1, Math.floor(def.price * autoSellRate)) * qty;
          return;
        }
        const ex = nextInv.find(x => x.id === id);
        if (ex) ex.qty += qty;
        else nextInv.push({ id, qty });
      });
      const stoneDelta = (outcome.stones || 0) + bonusStones;
      const nextMaxHp = calcMaxHpBase(prev);
      const nextHp = outcome.hpDelta
        ? Math.max(1, Math.min(nextMaxHp, prev.hp + outcome.hpDelta))
        : prev.hp;
      return {
        ...prev,
        stones: Math.max(0, prev.stones + stoneDelta),
        totalStones: prev.totalStones + Math.max(0, stoneDelta),
        cult: prev.cult + (outcome.cult || 0),
        hp: nextHp,
        bone: prev.bone + (outcome.bone || 0),
        wit: prev.wit + (outcome.wit || 0),
        luck: prev.luck + (outcome.luck || 0),
        inv: nextInv,
      };
    });
    addLog(lang === 'en' ? outcome.logEn : outcome.logZh, outcome.tone);
    setActiveEncounter(null);
  };

  // Equipment Affix Rerolling (万宝洗炼)
  const REFORGE_STONE_COST = 120;
  const REFORGE_ORE_COST = 1;
  const handleReforgeItem = (itemId: string) => {
    const ownedOre = S.inv.find(x => x.id === 'ore_star_silver')?.qty || 0;
    if (S.stones < REFORGE_STONE_COST || ownedOre < REFORGE_ORE_COST) {
      addLog(
        tr(lang, `洗炼需 ${REFORGE_STONE_COST} 灵石与星辰银×${REFORGE_ORE_COST}。`, `Reforge requires ${REFORGE_STONE_COST} stones and Star Silver×${REFORGE_ORE_COST}.`),
        'danger'
      );
      return;
    }
    const rolled = rollItemAffixes(2);
    playSound('loot', isMuted);
    setS(prev => {
      const nextInv = prev.inv
        .map(x => (x.id === 'ore_star_silver' ? { ...x, qty: x.qty - REFORGE_ORE_COST } : { ...x }))
        .filter(x => x.qty > 0);
      return {
        ...prev,
        stones: prev.stones - REFORGE_STONE_COST,
        inv: nextInv,
        itemAffixes: { ...(prev.itemAffixes || {}), [itemId]: rolled },
      };
    });
    const def = ITEMS.find(x => x.id === itemId);
    const label = def ? itemName(lang, def.id, def.name) : itemId;
    addLog(
      tr(lang, `✦ 【${label}】洗炼成功，已重铸 ${rolled.length} 条副词条！`, `✦ Reforged [${label}] with ${rolled.length} new affixes!`),
      'gold'
    );
  };

  // Idle Pet Expeditions (灵兽远征)
  const handleStartExpedition = (petId: string, route: ExpeditionRoute) => {
    const startTime = Date.now();
    playSound('click', isMuted);
    setS(prev => ({
      ...prev,
      petExpeditions: [
        ...(prev.petExpeditions || []).filter(ex => ex.petId !== petId),
        { petId, routeId: route.id, startTime, endTime: startTime + route.durationMs },
      ],
    }));
    addLog(
      tr(lang, `◈ 已派遣灵宠前往【${route.nameZh}】远征寻宝。`, `◈ Dispatched pet to [${route.nameEn}].`),
      'info'
    );
  };

  const handleClaimExpedition = (petId: string) => {
    const ex = (S.petExpeditions || []).find(e => e.petId === petId);
    if (!ex || Date.now() < ex.endTime) return;
    const route = EXPEDITION_ROUTES.find(r => r.id === ex.routeId);
    if (!route) return;
    const petObj = S.pets.find(p => p.id === petId);
    const petLv = petObj?.lv || 1;
    const mult = 1 + (petLv - 1) * 0.1;
    const stonesWon = Math.floor((route.stonesMin + Math.random() * (route.stonesMax - route.stonesMin)) * mult);
    const lootWon: { id: string; qty: number }[] = [];
    route.rewards.forEach(r => {
      if (Math.random() <= r.chance) {
        const qty = r.min + Math.floor(Math.random() * (r.max - r.min + 1));
        lootWon.push({ id: r.id, qty });
      }
    });
    playSound('loot', isMuted);
    setS(prev => {
      const nextInv = prev.inv.map(x => ({ ...x }));
      lootWon.forEach(g => {
        const found = nextInv.find(x => x.id === g.id);
        if (found) found.qty += g.qty;
        else nextInv.push({ id: g.id, qty: g.qty });
      });
      return {
        ...prev,
        stones: prev.stones + stonesWon,
        totalStones: prev.totalStones + stonesWon,
        inv: nextInv,
        petExpeditions: (prev.petExpeditions || []).filter(e => e.petId !== petId),
      };
    });
    const summary = lootWon
      .map(g => {
        const def = ITEMS.find(x => x.id === g.id);
        return `${def ? itemName(lang, def.id, def.name) : g.id}×${g.qty}`;
      })
      .join('、');
    addLog(
      tr(
        lang,
        `✦ 灵宠自【${route.nameZh}】满载而归！获灵石 +${stonesWon}${summary ? `，以及 ${summary}` : ''}。`,
        `✦ Pet returned from [${route.nameEn}]! +${stonesWon} stones${summary ? `, ${summary}` : ''}.`
      ),
      'gold'
    );
    addFloat(`+${stonesWon} ${tr(lang, '灵石', 'Stones')}`, '#8f6b2e');
  };

  // Market Auction House Handlers
  const handleBuyAuctionLot = (lot: AuctionLot) => {
    if ((S.auctionBoughtIds || []).includes(lot.lotId)) return;
    if (S.stones < lot.bidPrice) {
      addLog(tr(lang, '灵石不足，无法拍下该珍品。', 'Not enough stones to buy this lot.'), 'danger');
      return;
    }
    playSound('loot', isMuted);
    setS(prev => {
      const nextInv = prev.inv.map(x => ({ ...x }));
      const found = nextInv.find(x => x.id === lot.item.id);
      if (found) found.qty += lot.qty;
      else nextInv.push({ id: lot.item.id, qty: lot.qty });
      return {
        ...prev,
        stones: prev.stones - lot.bidPrice,
        inv: nextInv,
        auctionBoughtIds: [...(prev.auctionBoughtIds || []).slice(-40), lot.lotId],
      };
    });
    addLog(
      tr(
        lang,
        `✦ 拍卖成交：购得【${lot.item.name}】×${lot.qty}，耗费 ${lot.bidPrice} 灵石。`,
        `✦ Auction won: [${itemName(lang, lot.item.id, lot.item.name)}]×${lot.qty} for ${lot.bidPrice} stones.`
      ),
      'gold'
    );
  };

  const handleRefreshAuction = () => {
    if (S.stones < 50) {
      addLog(tr(lang, '刷新拍品需 50 灵石。', 'Refreshing auction lots costs 50 stones.'), 'danger');
      return;
    }
    playSound('click', isMuted);
    setS(prev => ({
      ...prev,
      stones: prev.stones - 50,
      auctionManualSeedOffset: (prev.auctionManualSeedOffset || 0) + 1,
    }));
  };

  // Auto-Sell Weak Gear & One-Click Sell Weak Gear
  const handleToggleAutoSell = () => {
    playSound('click', isMuted);
    setS(prev => ({ ...prev, autoSellWeakGear: !prev.autoSellWeakGear }));
  };

  const handleSellWeakGear = () => {
    const rate = S.activeCompanion === 'ziling' ? 0.75 : 0.6;
    let soldCount = 0;
    let stonesEarned = 0;
    const nextInv: { id: string; qty: number }[] = [];
    S.inv.forEach(entry => {
      const def = ITEMS.find(x => x.id === entry.id);
      if (def && isGearWeakerThanEquipped(S, entry.id)) {
        soldCount += entry.qty;
        stonesEarned += Math.max(1, Math.floor(def.price * rate)) * entry.qty;
      } else {
        nextInv.push({ ...entry });
      }
    });
    if (soldCount === 0) {
      addLog(tr(lang, '囊中暂无低于当前装备的弱装。', 'No weaker gear found to sell.'), 'info');
      return;
    }
    playSound('loot', isMuted);
    setS(prev => ({
      ...prev,
      stones: prev.stones + stonesEarned,
      totalStones: prev.totalStones + stonesEarned,
      inv: nextInv,
    }));
    addLog(
      tr(lang, `✦ 一键售出弱装 ${soldCount} 件，获灵石 +${stonesEarned}。`, `✦ Sold ${soldCount} weaker gear item(s) for +${stonesEarned} stones.`),
      'gold'
    );
  };

  // Quick-Equip Best Gear in Inventory
  const handleQuickEquip = () => {
    const { nextEquipped, changedCount } = findBestGearForSlots(S);
    if (changedCount === 0) {
      addLog(tr(lang, '当前所穿戴已是囊中最强法宝装备。', 'Already wearing your best gear.'), 'info');
      return;
    }
    playSound('loot', isMuted);
    const bonuses = updateEquipmentBonuses(nextEquipped, S.equipLv);
    setS(prev => {
      const nextState = { ...prev, equipped: nextEquipped, ...bonuses };
      return {
        ...nextState,
        hp: Math.min(calcMaxHp(nextState), prev.hp),
      };
    });
    addLog(
      tr(
        lang,
        `✦ 一键换装完成，共更换 ${changedCount} 件装备！`,
        `✦ Quick-equipped ${changedCount} stronger gear item(s)!`
      ),
      'success'
    );
  };

  // Artifact Crafting, Enhancing & Enchantments (supports bulk crafting)
  const craftArtifact = (bp: ArtifactBlueprint, requestedQty = 1) => {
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
    const maxByStones = bp.stoneCost > 0 ? Math.floor(S.stones / bp.stoneCost) : requestedQty;
    const maxByMats = bp.materials.reduce(
      (min, m) => Math.min(min, Math.floor(countItem(m.id) / m.qty)),
      Infinity
    );
    const maxCraftable = Math.max(0, Math.min(maxByStones, maxByMats));
    const qty = Math.min(requestedQty === -1 ? maxCraftable : requestedQty, maxCraftable);

    if (qty <= 0) {
      if (S.stones < bp.stoneCost) {
        addLog(`灵石匮乏，熔炉启火需要 ${bp.stoneCost} 灵石。`, 'danger');
      } else {
        const lacking = bp.materials.find(m => countItem(m.id) < m.qty);
        const matName = lacking ? ITEMS.find(x => x.id === lacking.id)?.name || lacking.id : '';
        addLog(`仙材不足！缺少【${matName}】。`, 'danger');
      }
      return;
    }

    let nextInv = S.inv.map(i => ({ ...i }));
    for (const mat of bp.materials) {
      const idx = nextInv.findIndex(i => i.id === mat.id);
      if (idx !== -1) {
        nextInv[idx].qty -= mat.qty * qty;
      }
    }
    nextInv = nextInv.filter(i => i.qty > 0);

    const existing = nextInv.find(i => i.id === bp.result);
    if (existing) existing.qty += qty;
    else nextInv.push({ id: bp.result, qty });

    let bestBonusLv = 0;
    let bestQuality = '凡品精铸';
    let celestialCount = 0;
    for (let i = 0; i < qty; i++) {
      const roll = Math.random() - S.luck * 0.005 - (curLv - 1) * 0.03;
      if (roll < 0.08) {
        celestialCount++;
        if (2 > bestBonusLv) {
          bestBonusLv = 2;
          bestQuality = '天品神兵';
        }
      } else if (roll < 0.30 && 1 > bestBonusLv) {
        bestBonusLv = 1;
        bestQuality = '宝器佳作';
      }
    }
    playSound(celestialCount > 0 ? 'breakthrough' : 'loot', isMuted);

    const prevEquipLv = S.equipLv[bp.result] || 0;
    const nextEquipLv = bestBonusLv > 0 && bestBonusLv > prevEquipLv
      ? { ...S.equipLv, [bp.result]: bestBonusLv }
      : S.equipLv;

    const expAdded = (18 + bp.minLevel * 12) * qty;
    let nextExp = (S.artifactExp || 0) + expAdded;
    let nextLv = curLv;
    while (nextLv < 10 && nextExp >= nextLv * 60) {
      nextExp -= nextLv * 60;
      nextLv++;
      addLog(`[器道升华] 地火纯青，晋升炼器宗师 Lv.${nextLv}！`, 'success');
    }

    const resultItem = ITEMS.find(x => x.id === bp.result);
    const bonuses = updateEquipmentBonuses(S.equipped, nextEquipLv);
    addLog(
      tr(
        lang,
        `⚒ 锤落星飞！成功铸造【${resultItem?.name || bp.result}】×${qty}[最高: ${bestQuality}]。炼器经验 +${expAdded}。`,
        `⚒ Forged ${itemName(lang, bp.result, resultItem?.name || bp.result)} ×${qty}! Forge EXP +${expAdded}.`
      ),
      celestialCount > 0 ? 'gold' : 'success'
    );
    addFloat(`✦ ×${qty}`, bestBonusLv >= 2 ? '#fbbf24' : '#f59e0b');

    setS(prev => ({
      ...prev,
      stones: prev.stones - bp.stoneCost * qty,
      inv: nextInv,
      equipLv: nextEquipLv,
      artifactExp: nextExp,
      artifactLv: nextLv,
      totalForged: (prev.totalForged || 0) + qty,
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

  const toggleLang = () => {
    const next: Lang = lang === 'zh' ? 'en' : 'zh';
    setLang(next);
    try {
      localStorage.setItem('xiuxian_lang', next);
    } catch {
      // ignore
    }
  };

  const openBackupModal = () => {
    playSound('click', isMuted);
    setBackupMsg(null);
    setCopiedBackup(false);
    setImportCode('');
    try {
      setExportCode(encodeSaveCode(S));
    } catch {
      setExportCode('');
    }
    setActiveModal('backup');
  };

  const copyExportCode = async () => {
    try {
      await navigator.clipboard.writeText(exportCode);
      setCopiedBackup(true);
      setTimeout(() => setCopiedBackup(false), 1800);
    } catch {
      setBackupMsg({
        text: tr(lang, '复制失败，请手动全选复制上方存档码。', 'Copy failed — please select and copy the code manually.'),
        ok: false,
      });
    }
  };

  const handleImportSave = () => {
    try {
      const parsed = decodeSaveCode(importCode);
      const merged: GameState = { ...INITIAL_STATE, ...parsed };
      localStorage.setItem('xiuxian_save', JSON.stringify(merged));
      setS(merged);
      setActiveBattle(null);
      setExportCode(encodeSaveCode(merged));
      setBackupMsg({
        text: tr(lang, '✦ 存档导入成功，仙途进度已恢复！', '✦ Save imported! Progress restored.'),
        ok: true,
      });
      addLog(tr(lang, '✦ 通过存档码成功恢复仙印进度。', '✦ Restored save progress from backup code.'), 'gold');
      playSound('breakthrough', isMuted);
    } catch {
      setBackupMsg({
        text: tr(lang, '存档码无效或已损坏，请检查后重试。', 'Invalid or corrupted save code.'),
        ok: false,
      });
      playSound('fail', isMuted);
    }
  };

  const manualSave = () => {
    playSound('loot', isMuted);
    try {
      localStorage.setItem('xiuxian_save', JSON.stringify(S));
      addLog(tr(lang, '天道记录宝盒神魂同步成功！仙印存档留存。', 'Saved locally to browser storage.'), 'gold');
    } catch {
      addLog(tr(lang, '乾坤空间已满，存档失败。', 'Storage full — save failed.'), 'danger');
    }
  };

  const hardReset = () => {
    playSound('click', isMuted);
    setShowSettingsMenu(false);
    setShowResetConfirm(true);
  };

  const confirmHardReset = () => {
    playSound('fail', isMuted);
    localStorage.removeItem('xiuxian_save');
    window.location.reload();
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

  const tribWeaponBonus = getTribWeaponBonus();
  const karmaBonus = getKarmaBonus(S);
  const rootMeta = getRootMeta(S.spiritualRoot);
  const totalInvQty = S.inv.reduce((sum, i) => sum + i.qty, 0);
  const btChancePct = rNext
    ? Math.min(96, (rNext.baseChance + S.wit * 0.012 + S.btBoost + tribWeaponBonus.btBonus + karmaBonus.btBonus + rootMeta.btBonus + (S.season === 3 ? 0.03 : 0)) * 100)
    : 100;
  const cultProgressPct = rNext ? Math.min(100, (S.cult / rNext.cult) * 100) : 100;
  const canAttemptBreakthrough = Boolean(rNext && S.cult >= rNext.cult);
  const gardenReady = S.gardenPlot === 2 && (S.gardenTurnsLeft ?? 0) <= 0;
  const claimedAchList = S.claimedAchievements || [];
  const claimableAchCount = ACHIEVEMENTS.filter(a => {
    if (claimedAchList.includes(a.id)) return false;
    if (S.achieved.includes(a.id)) return true;
    const id = a.id;
    if (id === 'first_break' && S.realm >= 1) return true;
    if (id === 'foundation' && S.realm >= 6) return true;
    if (id === 'golden' && S.realm >= 10) return true;
    if (id === 'battle_10' && S.battleWins >= 10) return true;
    if (id === 'battle_50' && S.battleWins >= 50) return true;
    if (id === 'rich' && S.stones >= 3000) return true;
    if (id === 'sect_join' && S.sect !== null) return true;
    if (id === 'sect_rank' && S.sectRank >= 2) return true;
    if (id === 'alchemy_10' && S.totalAlchemy >= 10) return true;
    if (id === 'alchemy_50' && S.totalAlchemy >= 50) return true;
    if (id === 'artifact_5' && (S.totalForged || 0) >= 5) return true;
    if (id === 'artifact_20' && (S.totalForged || 0) >= 20) return true;
    if (id === 'zone_master' && S.zonesCleared >= 4) return true;
    if (id === 'explorer' && S.zonesCleared >= 1) return true;
    if (id === 'dao_init' && S.daoComprehend >= 3) return true;
    if (id === 'seclude_10' && S.totalSeclude >= 10) return true;
    if (id === 'legendary' && S.realm >= 16) return true;
    if (id === 'immortal' && S.realm >= 21) return true;
    return false;
  }).length;

  const getItemDisplayMeta = (item: Item) => getItemDisplayMetaBase(item, lang);

  return (
    <div className="relative h-[100dvh] w-full select-none overflow-hidden font-serif bg-[#f4efe4] paper-grain text-[#1f1c17] flex flex-col">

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
            className="fixed z-50 pointer-events-none text-xs font-bold tracking-wider drop-shadow-[0_1px_2px_rgba(244,239,228,0.95)] font-serif"
            style={{ left: `${f.x}%`, top: `${f.y}%`, color: f.color }}
          >
            {f.text}
          </motion.span>
        ))}
      </AnimatePresence>

      {/* TOP BAR (Single-Row 3-Zone Header) */}
      <header className="h-12 lg:h-14 shrink-0 border-b border-[#d8ccb7] bg-[#efe7d8]/90 backdrop-blur-md px-3 lg:px-7 flex items-center justify-between gap-2 lg:gap-3">
        {/* Zone 1: Title & Era */}
        <div className="flex items-center gap-2 lg:gap-3.5 min-w-0">
          <span className="text-base lg:text-xl font-bold tracking-[0.18em] lg:tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-[#a63a2a] via-[#6e2e23] to-[#8f6b2e] whitespace-nowrap shrink-0">
            {tr(lang, '修仙', 'Cultivation')}
          </span>
          <span className="text-[#a99c87] hidden sm:inline" aria-hidden="true">·</span>
          <span className="text-xs text-[#574d3f] font-sans tabular-nums whitespace-nowrap hidden sm:inline">
            {tr(lang, `开天 ${S.year} 年 · ${['春', '夏', '秋', '冬'][S.season]}`, `Year ${S.year} · ${SEASON_EN[S.season] || 'Spring'}`)}
          </span>
          <span className="text-[#a99c87]" aria-hidden="true">·</span>
          <span className="text-xs font-medium text-[#a63a2a] font-sans whitespace-nowrap truncate">
            {realmLabel(lang, S.realm, rCurrent.name)}
          </span>
        </div>

        {/* Zone 2: Fast Global Modals (Desktop; mobile uses 百宝 tab) */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 font-sans">
          <button
            onClick={() => { playSound('click', isMuted); setActiveModal('inventory'); }}
            className="h-9 px-3.5 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 hover:bg-[#e3d9c7] hover:border-indigo-400/40 text-[13px] text-[#343b5e] transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 tabular-nums"
          >
            <ShoppingBag size={15} className="text-[#3e4873]" />
            <span>{tr(lang, '乾坤袋', 'Bag')}</span>
            <span className="text-xs text-[#574d3f]">({totalInvQty})</span>
          </button>
          <button
            onClick={() => { playSound('click', isMuted); setActiveModal('shop'); }}
            className="h-9 px-3.5 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 hover:bg-[#e3d9c7] hover:border-amber-400/40 text-[13px] text-[#6e4f19] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {tr(lang, '万宝坊市', 'Market')}
          </button>
          <button
            onClick={() => { playSound('click', isMuted); setActiveModal('formations'); }}
            className={`h-9 px-3.5 rounded-lg border text-[13px] transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 tabular-nums ${
              activeSynergies.length > 0
                ? 'border-amber-400/50 bg-[#8f6b2e]/10 text-[#6e4f19] shadow-[0_0_12px_rgba(251,191,36,0.18)] hover:border-amber-300'
                : 'border-[#cfc0a7] bg-[#f3ece0]/75 hover:bg-[#e3d9c7] hover:border-[#a63a2a]/45 text-[#383128]'
            }`}
            title={activeSynergyNames.length > 0 ? `已激活连携: ${activeSynergyNames.join('、')}` : tr(lang, '打开守护阵盘', 'Open Formations')}
          >
            <span>{tr(lang, '守护阵盘', 'Arrays')}</span>
            <span className="text-xs text-[#574d3f]">
              {S.activeFormations.length}/{FORMATIONS.length}
              {activeSynergies.length > 0 ? ` · ${tr(lang, '连携', 'Syn')}${activeSynergies.length}` : ''}
            </span>
          </button>
        </div>

        {/* Zone 3: System Actions & Mobile Stone Readout */}
        <div className="flex items-center gap-1.5 shrink-0 font-sans">
          <span className="lg:hidden text-xs font-semibold text-[#7f5b1d] tabular-nums mr-0.5">
            {S.stones}{tr(lang, ' 石', '')}
          </span>
          <button
            onClick={() => { playSound('click', isMuted); setShowReincModal(true); }}
            className={`h-8 px-2.5 lg:h-9 lg:px-3 rounded-lg border flex items-center gap-1 transition-colors cursor-pointer text-xs font-medium whitespace-nowrap ${
              S.realm >= 18
                ? 'border-amber-400/50 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-amber-500/25'
                : 'border-[#c7b79c] hover:border-amber-400/40 hover:bg-[#8f6b2e]/10 text-[#26211b] hover:text-[#6e4f19]'
            }`}
            title={tr(lang, '轮回转世与因果天赋', 'Reincarnation & Karma Perks')}
          >
            <RefreshCw size={13} />
            <span className="hidden sm:inline">{tr(lang, '轮回', 'Karma')}</span>
            {(S.karma || 0) > 0 && (
              <span className="text-xs tabular-nums text-[#7f5b1d]">{S.karma}</span>
            )}
          </button>
          <button
            onClick={toggleLang}
            className="h-8 px-2.5 lg:h-9 lg:px-2.5 rounded-lg border border-[#c7b79c] hover:border-[#a63a2a]/45 hover:bg-[#4a3560]/10 flex items-center gap-1 text-[#26211b] hover:text-[#4a3261] transition-colors cursor-pointer text-xs font-medium whitespace-nowrap"
            title={tr(lang, 'Switch to English', '切换为中文')}
          >
            <Globe size={13} />
            <span>{lang === 'zh' ? 'EN' : '中'}</span>
          </button>

          {/* Settings Menu (consolidates Audio / Backup / Save / Reset) */}
          <div className="relative" ref={settingsRef}>
            <button
              type="button"
              onClick={() => { playSound('click', isMuted); setShowSettingsMenu(prev => !prev); }}
              className={`h-8 w-8 lg:h-9 lg:w-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                showSettingsMenu
                  ? 'border-[#a63a2a]/55 bg-[#4a3560]/12 text-[#1f1c17]'
                  : 'border-[#c7b79c] hover:border-[#a89575] hover:bg-[#e3d9c7] text-[#383128] hover:text-[#1f1c17]'
              }`}
              aria-label={tr(lang, '设置与存档', 'Settings & Save')}
              title={tr(lang, '设置与存档', 'Settings & Save')}
            >
              <Settings size={15} />
            </button>

            <AnimatePresence>
              {showSettingsMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-2 w-48 rounded-xl border border-[#c1b094] bg-[#fbf8f1] shadow-[0_18px_48px_rgba(30,24,16,0.18)] py-1.5 z-40"
                >
                  <button
                    type="button"
                    onClick={() => setIsMuted(prev => !prev)}
                    className="w-full px-3.5 py-2.5 text-left text-xs text-[#26211b] hover:bg-[#e3d9c7] flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    {isMuted ? <VolumeX size={14} className="text-[#574d3f]" /> : <Volume2 size={14} className="text-[#583b73]" />}
                    <span>{isMuted ? tr(lang, '开启音效', 'Unmute Audio') : tr(lang, '关闭音效', 'Mute Audio')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowSettingsMenu(false); openBackupModal(); }}
                    className="w-full px-3.5 py-2.5 text-left text-xs text-[#26211b] hover:bg-[#e3d9c7] flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <ArrowLeftRight size={14} className="text-[#7f5b1d]" />
                    <span>{tr(lang, '导入 / 导出存档', 'Export / Import Save')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowSettingsMenu(false); manualSave(); }}
                    className="w-full px-3.5 py-2.5 text-left text-xs text-[#26211b] hover:bg-[#e3d9c7] flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <Save size={14} className="text-[#20596c]" />
                    <span>{tr(lang, '立即保存进度', 'Save Progress')}</span>
                  </button>
                  <PWAInstallMenuButton lang={lang} onInstalled={() => setShowSettingsMenu(false)} />
                  <div className="my-1 border-t border-[#cfc0a7]" />
                  <button
                    type="button"
                    onClick={hardReset}
                    className="w-full px-3.5 py-2.5 text-left text-xs text-[#a63a2a] hover:bg-[#a63a2a]/10 flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <Trash2 size={14} />
                    <span>{tr(lang, '重置存档', 'Reset Save')}</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* MAIN 3-COLUMN WORKSPACE */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">

        {/* LEFT COLUMN: CULTIVATOR STATUS SHEET */}
        <aside className={`${
          mobilePane === 'status' ? 'flex flex-1 min-h-0 overflow-hidden' : 'hidden'
        } lg:flex lg:flex-none w-full lg:w-[310px] xl:w-[330px] shrink-0 lg:border-r border-[#d8ccb7] bg-[#efe7d8]/70 px-4 py-3.5 lg:px-5 lg:py-4 flex-col justify-between lg:justify-start gap-3 lg:gap-4 lg:overflow-y-auto`}>
          {/* Cultivator Header */}
          <div className="flex items-center justify-between gap-2.5 pb-3.5 border-b border-[#ded3bf]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-[#4a3560]/10 border border-purple-400/25 flex items-center justify-center shrink-0">
                <User size={19} className="text-[#a63a2a]" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#a63a2a] tracking-wider truncate">{realmLabel(lang, S.realm, rCurrent.name)}</div>
                <div className="text-xs text-[#6b5f4f] font-sans truncate mt-0.5">
                  {S.sect
                    ? `${lang === 'en' ? (SECT_EN[S.sect]?.name || currentSect?.name || 'Sect') : (currentSect?.name || '仙门')} · ${lang === 'en' ? (SECT_RANK_EN[S.sectRank] || 'Disciple') : ['弟子', '执事', '长老', '宗主'][S.sectRank]}`
                    : tr(lang, '散修道友', 'Rogue Cultivator')}
                </div>
              </div>
            </div>
            <div className="text-right shrink-0 font-sans">
              <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '灵石', 'Stones')}</div>
              <div className="text-sm font-bold text-[#7f5b1d] tabular-nums">{S.stones}</div>
            </div>
          </div>

          {/* Spiritual Root Readout */}
          <div className="flex items-center justify-between gap-2 -mt-1.5 px-2.5 py-1.5 rounded-lg bg-[#e9dfd0]/80 border border-[#d6c9b2] text-xs font-sans">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-5 h-5 rounded bg-[#a63a2a] text-[#faf5eb] font-serif font-bold text-[11px] flex items-center justify-center shrink-0">
                {rootMeta.sealChar}
              </span>
              <span className="truncate font-semibold text-[#2a241d]">
                {lang === 'en' ? rootMeta.nameEn : rootMeta.nameZh}
              </span>
            </div>
            <span className="text-[11px] text-[#2e6f5e] font-semibold tabular-nums shrink-0">
              {rootTierLabel(lang, rootMeta.tier)} · ×{rootMeta.cultMult.toFixed(2)}
            </span>
          </div>

          {/* 4 Vital Progress Bars (2x2 compact on mobile, stacked on desktop) */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-2.5 lg:gap-0 lg:space-y-3 font-sans">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#574d3f]">{tr(lang, '气血', 'HP')}</span>
                <span className="text-[#942f21] font-medium tabular-nums">{S.hp} / {calcMaxHp()}</span>
              </div>
              <div className="h-2 rounded-full bg-[#e7dece] overflow-hidden">
                <div
                  className="h-full bg-rose-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (S.hp / calcMaxHp()) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#574d3f]">{tr(lang, '灵力', 'SP')}</span>
                <span className="text-[#1f5c6b] font-medium tabular-nums">{S.sp} / {calcMaxSp()}</span>
              </div>
              <div className="h-2 rounded-full bg-[#e7dece] overflow-hidden">
                <div
                  className="h-full bg-cyan-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (S.sp / calcMaxSp()) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#383128]">{tr(lang, '神识体力', 'Energy')}</span>
                <span className="text-[#7f5b1d] font-medium tabular-nums">{S.exploreEnergy} / {S.maxExploreEnergy}</span>
              </div>
              <div className="h-2 rounded-full bg-[#e3d9c7] overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (S.exploreEnergy / S.maxExploreEnergy) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#383128]">{tr(lang, '境界修为', 'Cultivation')}</span>
                <span className="text-[#a63a2a] font-medium tabular-nums">
                  {rNext ? `${S.cult} / ${rNext.cult}` : tr(lang, '圆满极境', 'Max Realm')}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#e3d9c7] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#2e6f5e] to-[#8f6b2e] rounded-full transition-all duration-300"
                  style={{ width: `${cultProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* 2-Column Core Attribute Grid */}
          <div className="pt-3.5 border-t border-[#d8ccb7] grid grid-cols-2 gap-x-4 gap-y-2.5 font-sans text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#574d3f]">{tr(lang, '根骨', 'Bone')}</span>
              <span className="text-[#1f1c17] font-medium tabular-nums">{S.bone}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#574d3f]">{tr(lang, '悟性', 'Wit')}</span>
              <span className="text-[#1f1c17] font-medium tabular-nums">{S.wit}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#574d3f]">{tr(lang, '气运', 'Luck')}</span>
              <div className="flex items-center gap-1">
                <span className="text-[#7f5b1d] font-medium tabular-nums">{calcLuck()}</span>
                {(synergyBonusTotals.luck || 0) > 0 && (
                  <span
                    className="text-[11px] text-[#7f5b1d] bg-[#8f6b2e]/14 border border-amber-400/40 px-1 rounded leading-tight tabular-nums"
                    title={tr(lang, `阵法连携气运加成: +${synergyBonusTotals.luck}`, `Array Synergy Luck Bonus: +${synergyBonusTotals.luck}`)}
                  >
                    ☯+{synergyBonusTotals.luck}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#574d3f]">{tr(lang, '效率', 'Speed')}</span>
              <div className="flex items-center gap-1">
                <span className="text-[#583b73] font-medium tabular-nums">+{(calcEff() * 100).toFixed(0)}%</span>
                {(synergyBonusTotals.cultEff || 0) > 0 && (
                  <span
                    className="text-[11px] text-[#7f5b1d] bg-[#8f6b2e]/14 border border-amber-400/40 px-1 rounded leading-tight tabular-nums"
                    title={tr(lang, `阵法连携修炼效率加成: +${((synergyBonusTotals.cultEff || 0) * 100).toFixed(0)}%`, `Array Synergy Speed Bonus: +${((synergyBonusTotals.cultEff || 0) * 100).toFixed(0)}%`)}
                  >
                    ☯+{((synergyBonusTotals.cultEff || 0) * 100).toFixed(0)}%
                  </span>
                )}
              </div>
            </div>

            <div className="col-span-1 lg:col-span-2 flex items-center justify-between pt-2 border-t border-[#ded3bf]">
              <span className="text-[#574d3f]">{tr(lang, '太初攻击', 'Attack')}</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-[#a63a2a] font-semibold tabular-nums">{calcAtk()}</span>
                {((synergyBonusTotals.atkPct || 0) + (synergyBonusTotals.all || 0)) > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#8f6b2e]/14 text-[#7f5b1d] border border-amber-400/40 rounded text-[11px] leading-none tabular-nums"
                    title={tr(lang, `阵法连携攻击加成: +${(((synergyBonusTotals.atkPct || 0) + (synergyBonusTotals.all || 0)) * 100).toFixed(0)}%`, `Array Synergy ATK Bonus: +${(((synergyBonusTotals.atkPct || 0) + (synergyBonusTotals.all || 0)) * 100).toFixed(0)}%`)}
                  >
                    <span>☯</span>
                    <span>+{(((synergyBonusTotals.atkPct || 0) + (synergyBonusTotals.all || 0)) * 100).toFixed(0)}%</span>
                  </span>
                )}
                {activePetType && ['atkPct', 'all', 'fireDmgPet'].includes(activePetType.bonus) && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#a63a2a]/10 text-[#942f21] border border-rose-500/25 rounded text-[11px] leading-none tabular-nums"
                    title={tr(lang, `战宠【${activePetType.name}】加攻: +${((getPetBonus().atkPct || getPetBonus().all || getPetBonus().fireDmgPet || 0) * 100).toFixed(0)}%`, `Pet [${PET_EN[activePetType.id]?.name || activePetType.name}] ATK Bonus: +${((getPetBonus().atkPct || getPetBonus().all || getPetBonus().fireDmgPet || 0) * 100).toFixed(0)}%`)}
                  >
                    <span>{activePetType.icon}</span>
                    <span>
                      {activePetType.bonus === 'all' ? tr(lang, '全', 'ALL') : activePetType.bonus === 'fireDmgPet' ? tr(lang, '火', 'FIR') : tr(lang, '攻', 'ATK')}+
                      {((getPetBonus().atkPct || getPetBonus().all || getPetBonus().fireDmgPet || 0) * 100).toFixed(0)}%
                    </span>
                  </motion.span>
                )}
              </div>
            </div>

            <div className="col-span-1 lg:col-span-2 flex items-center justify-between pt-2 lg:pt-0 border-t lg:border-t-0 border-[#ded3bf]">
              <span className="text-[#574d3f]">{tr(lang, '九玄防御', 'Defense')}</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-[#2e6f5e] font-semibold tabular-nums">{calcDef()}</span>
                {((synergyBonusTotals.defPct || 0) + (synergyBonusTotals.all || 0)) > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#8f6b2e]/14 text-[#7f5b1d] border border-amber-400/40 rounded text-[11px] leading-none tabular-nums"
                    title={tr(lang, `阵法连携防御加成: +${(((synergyBonusTotals.defPct || 0) + (synergyBonusTotals.all || 0)) * 100).toFixed(0)}%`, `Array Synergy DEF Bonus: +${(((synergyBonusTotals.defPct || 0) + (synergyBonusTotals.all || 0)) * 100).toFixed(0)}%`)}
                  >
                    <span>☯</span>
                    <span>+{(((synergyBonusTotals.defPct || 0) + (synergyBonusTotals.all || 0)) * 100).toFixed(0)}%</span>
                  </span>
                )}
                {activePetType && ['defPct', 'all', 'dodge', 'spRegen'].includes(activePetType.bonus) && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#2e6f5e]/10 text-[#24614f] border border-emerald-500/25 rounded text-[11px] leading-none tabular-nums"
                    title={tr(lang, `战宠【${activePetType.name}】加防/辅: +${((getPetBonus().defPct || getPetBonus().all || getPetBonus().dodge || getPetBonus().spRegen || 0) * 100).toFixed(0)}%`, `Pet [${PET_EN[activePetType.id]?.name || activePetType.name}] Support Bonus: +${((getPetBonus().defPct || getPetBonus().all || getPetBonus().dodge || getPetBonus().spRegen || 0) * 100).toFixed(0)}%`)}
                  >
                    <span>{activePetType.icon}</span>
                    <span>
                      {activePetType.bonus === 'all' ? tr(lang, '全', 'ALL') : activePetType.bonus === 'dodge' ? tr(lang, '闪', 'EVD') : activePetType.bonus === 'spRegen' ? tr(lang, '恢', 'REG') : tr(lang, '防', 'DEF')}+
                      {((getPetBonus().defPct || getPetBonus().all || getPetBonus().dodge || getPetBonus().spRegen || 0) * 100).toFixed(0)}%
                    </span>
                  </motion.span>
                )}
              </div>
            </div>
          </div>

          {/* Slotted Equipment & Active Companions/Formations */}
          <div className="pt-2.5 lg:pt-3.5 border-t border-[#ded3bf] space-y-2 font-sans text-xs">
            <div className="text-[11px] text-[#6b5f4f] tracking-wider">{tr(lang, '装备与随行', 'Gear & Allies')}</div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-1.5 lg:gap-0 lg:space-y-2">
              {([
                { slot: 'weapon' as const, label: tr(lang, '武器', 'Weapon'), fallback: tr(lang, '未装备', 'Empty') },
                { slot: 'armor' as const, label: tr(lang, '防具', 'Armor'), fallback: tr(lang, '未装备', 'Empty') },
                { slot: 'ring' as const, label: tr(lang, '指环', 'Ring'), fallback: tr(lang, '未装备', 'Empty') },
                { slot: 'accessory' as const, label: tr(lang, '法宝', 'Relic'), fallback: tr(lang, '未装备', 'Empty') },
              ]).map(({ slot, label, fallback }) => {
                const eqId = S.equipped?.[slot];
                const eqItem = eqId ? ITEMS.find(x => x.id === eqId) : null;
                const eqLv = eqId ? (S.equipLv[eqId] || 0) : 0;
                const ench = eqId ? S.enchantSlots[eqId] : null;
                return (
                  <div key={slot} className="flex items-center justify-between gap-2 group">
                    <span className="text-[#6b5f4f] shrink-0">{label}</span>
                    <div className="flex items-center gap-1 min-w-0">
                      <span className={`truncate ${eqItem ? 'text-[#26211b]' : 'text-[#7d705e]'}`} title={ench ? `${tr(lang, '铭纹', 'Ench')}: ${ench.type}+${ench.bonus}` : undefined}>
                        {eqItem ? `${itemName(lang, eqItem.id, eqItem.name)}${eqLv > 0 ? ` +${eqLv}` : ''}` : fallback}
                      </span>
                      {ench && (
                        <span className="text-[10px] text-[#583b73]/90 shrink-0">{tr(lang, '纹', 'E')}</span>
                      )}
                      {eqItem && (
                        <button
                          onClick={() => unequipItem(slot)}
                          className="text-[11px] text-[#a63a2a] lg:opacity-0 lg:group-hover:opacity-100 transition-opacity hover:text-[#942f21] cursor-pointer shrink-0"
                        >
                          {tr(lang, '卸下', 'Off')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 mt-2 border-t border-[#e3d9c7] grid grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-1.5 lg:gap-0 lg:space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6b5f4f] shrink-0">{tr(lang, '洞府', 'Cave')}</span>
                <span className="text-[#7f5b1d] truncate tabular-nums">
                  {lang === 'en' ? (CAVE_EN[S.caveLv] || caveCurrent.name) : caveCurrent.name}
                  {S.seclusion?.active ? ` · ${tr(lang, '闭关', 'Secl')} ${formatCountdown(S.seclusion.endTime - nowMs)}` : ''}
                </span>
              </div>
              {S.activeCompanion && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6b5f4f] shrink-0">{tr(lang, '随行', 'Ally')}</span>
                  <span className="text-[#6e4f19] truncate">
                    {lang === 'en'
                      ? (RELATION_EN[S.activeCompanion]?.name || (S.relations || DEFAULT_RELATIONS).find(r => r.id === S.activeCompanion)?.name)
                      : (S.relations || DEFAULT_RELATIONS).find(r => r.id === S.activeCompanion)?.name}
                  </span>
                </div>
              )}
              {activePetType && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6b5f4f] shrink-0">{tr(lang, '战宠', 'Pet')}</span>
                  <span className="text-[#583b73] truncate">
                    {activePetType.icon} {lang === 'en' ? (PET_EN[activePetType.id]?.name || activePetType.name) : activePetType.name}
                  </span>
                </div>
              )}
              {activeFormTitles.length > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6b5f4f] shrink-0">{tr(lang, '阵盘', 'Arrays')}</span>
                  <span className={`truncate ${activeSynergies.length > 0 ? 'text-[#7f5b1d]' : 'text-[#574d3f]'}`}>
                    {activeFormTitles.length}{tr(lang, '座', ' on')}{activeSynergies.length > 0 ? ` · ${activeSynergies.length}${tr(lang, '连携', ' syn')}` : ''}
                  </span>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* CENTER WORKSPACE: NAVIGATION TABS + STREAMLINED SYSTEM VIEWS */}
        <main className={`${
          mobilePane === 'play' ? 'flex' : 'hidden'
        } lg:flex flex-1 flex-col min-w-0 min-h-0 bg-[#f4efe4]`}>
          {/* Primary Tab Strip (horizontally scrollable on narrow mobile, clean flex row on desktop) */}
          <nav className="h-11 lg:h-12 shrink-0 border-b border-[#d8ccb7] bg-[#ebe2d2] px-2 sm:px-4 lg:px-7 flex items-center gap-0.5 lg:gap-1.5 overflow-x-auto">
            {([
              { key: 'cultivate', label: tr(lang, '修炼', 'Cult'), alert: canAttemptBreakthrough },
              { key: 'sect', label: tr(lang, '宗门', 'Sect'), alert: false },
              { key: 'alchemy', label: tr(lang, '炼丹', 'Alch'), alert: false },
              { key: 'artifacts', label: tr(lang, '炼器', 'Forge'), alert: false },
              { key: 'adventure', label: tr(lang, '秘境', 'Realm'), alert: false },
              { key: 'dao', label: tr(lang, '悟道', 'Dao'), alert: false },
              { key: 'companions', label: tr(lang, '仙友', 'Ally'), alert: false },
              { key: 'achievements', label: tr(lang, '功德', 'Feat'), alert: claimableAchCount > 0 },
            ] as const).map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => { playSound('click', isMuted); setActiveTab(tab.key); }}
                  className={`relative h-11 lg:h-12 px-3 lg:px-3.5 text-xs sm:text-[13px] lg:text-sm font-medium tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-1 ${
                    isActive ? 'text-[#1f1c17]' : 'text-[#574d3f] hover:text-[#26211b]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.alert && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"
                      title={tab.key === 'cultivate' ? tr(lang, '可突破境界', 'Breakthrough Ready') : tr(lang, '有可领取功德', 'Rewards Ready')}
                    />
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="primaryNavUnderline"
                      transition={{ duration: 0.18 }}
                      className="absolute bottom-0 left-2 right-2 lg:left-2.5 lg:right-2.5 h-0.5 bg-[#a63a2a] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Tab Body (scrollable on all viewports so small screens never clip content) */}
          <div className="flex-1 p-3.5 sm:p-5 lg:p-7 overflow-y-auto min-h-0 flex flex-col">

            {/* 1. CULTIVATE VIEW */}
            {activeTab === 'cultivate' && (
              <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-6">
                {/* Mobile Sub-Screen Selector */}
                <div className="lg:hidden grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#ebe2d2] border border-[#d8ccb7] font-sans">
                  {([
                    { key: 'meditate', label: tr(lang, '打坐破境', 'Meditate') },
                    { key: 'affairs', label: tr(lang, '洞府事务', 'Cave') },
                    { key: 'heartMethods', label: tr(lang, `心法 (${S.heartMethods.length})`, `Arts (${S.heartMethods.length})`) },
                  ] as const).map(sub => (
                    <button
                      key={sub.key}
                      type="button"
                      onClick={() => { playSound('click', isMuted); setCultivateMobileSub(sub.key); }}
                      className={`h-9 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                        cultivateMobileSub === sub.key
                          ? 'bg-[#a63a2a]/14 text-[#7d281c]'
                          : 'text-[#383128] hover:text-[#1f1c17]'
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
                  } lg:flex xl:col-span-5 min-w-0 overflow-hidden p-4 lg:p-6 rounded-2xl border border-[#d3c5ad] bg-[#fbf8f1] flex-col items-center justify-center gap-3 lg:gap-4`}>
                    <button
                      onClick={cmdMeditate}
                      className={`w-32 h-32 lg:w-36 lg:h-36 rounded-full border bg-gradient-to-tr from-[#efe3cd] to-[#faf6ed] hover:border-purple-400/65 hover:shadow-[0_0_38px_rgba(168,138,255,0.26)] active:scale-95 transition-all duration-150 flex flex-col items-center justify-center gap-2 cursor-pointer group shrink-0 ${
                        autoMeditateRunning
                          ? 'border-purple-400/70 shadow-[0_0_32px_rgba(168,138,255,0.28)]'
                          : 'border-[#a63a2a]/40'
                      }`}
                    >
                      <Flame
                        size={32}
                        className={`text-[#8f6b2e] group-hover:scale-110 transition-transform duration-150 ${
                          autoMeditateRunning ? 'scale-105' : ''
                        }`}
                      />
                      <span className="text-sm font-bold tracking-[0.22em] text-[#7d281c]">{tr(lang, '打坐纳灵', 'Meditate')}</span>
                    </button>

                    {/* Auto Meditation Toggle below meditation icon */}
                    <div className="flex flex-col items-center gap-1.5 w-full max-w-[184px] mx-auto min-w-0">
                      {!autoMeditateUnlocked ? (
                        <button
                          type="button"
                          onClick={toggleAutoMeditate}
                          className="w-full h-9 px-3 rounded-xl border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#6b5f4f] hover:text-[#383128] hover:border-white/[0.14] text-xs font-sans font-medium flex items-center justify-center gap-1.5 overflow-hidden cursor-pointer transition-colors"
                        >
                          <Lock size={13} className="text-[#6b5f4f] shrink-0" />
                          <span className="truncate">{tr(lang, '自动打坐 · 筑基解锁', 'Auto · Foundation')}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={toggleAutoMeditate}
                          aria-pressed={autoMeditateEnabled}
                          className={`w-full h-9 px-3 rounded-xl border text-xs font-sans font-medium flex items-center justify-center gap-1.5 overflow-hidden cursor-pointer transition-all duration-150 ${
                            autoMeditateRunning
                              ? 'border-purple-400/60 bg-[#4a3560]/14 text-[#7d281c] hover:bg-purple-500/30 shadow-[0_0_16px_rgba(168,138,255,0.18)]'
                              : autoMeditateEnabled && autoMeditatePauseReason
                              ? 'border-amber-400/45 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-amber-500/25'
                              : 'border-[#c7b79c] bg-[#efe7d8] text-[#383128] hover:border-purple-400/45 hover:text-[#1f1c17]'
                          }`}
                        >
                          {autoMeditateRunning ? (
                            <RefreshCw size={13} className="text-[#7f5b1d] animate-spin shrink-0" />
                          ) : autoMeditateEnabled && autoMeditatePauseReason ? (
                            <Pause size={13} className="text-[#7f5b1d] shrink-0" />
                          ) : (
                            <RefreshCw size={13} className="text-[#574d3f] shrink-0" />
                          )}
                          <span className="truncate">
                            {autoMeditateRunning
                              ? tr(lang, '自动打坐 · 1秒/次', 'Auto · 1s/tick')
                              : autoMeditateEnabled && autoMeditatePauseReason
                              ? tr(lang, '自动打坐 · 已暂停', 'Auto · Paused')
                              : tr(lang, '自动打坐 · 已关闭', 'Auto · Off')}
                          </span>
                        </button>
                      )}
                      {autoMeditateUnlocked && autoMeditateEnabled && autoMeditatePauseReason && (
                        <span className="text-[11px] text-[#7f5b1d]/90 font-sans text-center leading-snug">
                          {autoMeditatePauseReason}
                        </span>
                      )}
                    </div>

                    <span className="text-xs text-[#6b5f4f] font-sans text-center leading-relaxed max-w-full">
                      {tr(lang, `Space 快捷打坐 · 修炼效率 +${(calcEff() * 100).toFixed(0)}%`, `Space to meditate · Eff +${(calcEff() * 100).toFixed(0)}%`)}
                    </span>

                    {/* Mobile Compact Breakthrough Strip inside Meditate view */}
                    <div className="lg:hidden w-full pt-3 mt-1 border-t border-[#ded3bf] space-y-2">
                      <div className="flex items-center justify-between text-xs font-sans tabular-nums">
                        <span className="text-[#574d3f]">{tr(lang, '破境进度', 'Breakthrough')}</span>
                        <span className="text-[#26211b] font-medium">
                          {rNext ? `${realmLabel(lang, S.realm, rCurrent.name)} → ${realmLabel(lang, S.realm + 1, rNext.name)} (${btChancePct.toFixed(1)}%)` : `${realmLabel(lang, S.realm, rCurrent.name)} · MAX`}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#e7dece] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#a63a2a] to-[#8f6b2e] rounded-full transition-all duration-300"
                          style={{ width: `${cultProgressPct}%` }}
                        />
                      </div>
                      <button
                        onClick={cmdBreakthrough}
                        className={`w-full h-10 rounded-xl border text-[13px] font-semibold tracking-wider transition-all cursor-pointer flex items-center justify-between px-4 ${
                          canAttemptBreakthrough
                            ? 'border-amber-400/60 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-amber-500/25 shadow-[0_0_16px_rgba(251,191,36,0.18)]'
                            : 'border-[#8f6b2e]/35 bg-[#4a3560]/10 text-[#a63a2a] hover:border-[#a63a2a]/55'
                        }`}
                      >
                        <span>{canAttemptBreakthrough ? tr(lang, '修为已满 · 立即渡劫破境', 'Ready · Break Through') : tr(lang, '合掌冲关破境', 'Attempt Breakthrough')}</span>
                        <span className="font-sans text-xs tabular-nums">{cultProgressPct.toFixed(0)}%</span>
                      </button>
                    </div>
                  </div>

                  {/* Breakthrough & Quick Affairs */}
                  <div className={`${
                    cultivateMobileSub === 'affairs' ? 'flex' : 'hidden'
                  } lg:flex xl:col-span-7 min-w-0 p-4 lg:p-6 rounded-2xl border border-[#d3c5ad] bg-[#fbf8f1] flex-col justify-between gap-4 lg:gap-5`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-[#574d3f] font-sans">{tr(lang, '破境进度', 'Breakthrough')}</span>
                        <span className="text-[#26211b] font-sans font-medium tabular-nums">
                          {rNext ? `${realmLabel(lang, S.realm, rCurrent.name)} → ${realmLabel(lang, S.realm + 1, rNext.name)} (${btChancePct.toFixed(1)}%)` : `${realmLabel(lang, S.realm, rCurrent.name)} · MAX`}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#e7dece] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#a63a2a] to-[#8f6b2e] rounded-full transition-all duration-300"
                          style={{ width: `${cultProgressPct}%` }}
                        />
                      </div>
                      <button
                        onClick={cmdBreakthrough}
                        className={`w-full h-10 rounded-xl border text-[13px] font-semibold tracking-wider transition-all cursor-pointer flex items-center justify-between px-4 ${
                          canAttemptBreakthrough
                            ? 'border-amber-400/60 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-amber-500/25 shadow-[0_0_16px_rgba(251,191,36,0.18)]'
                            : 'border-[#8f6b2e]/35 bg-[#4a3560]/10 text-[#a63a2a] hover:border-[#a63a2a]/55'
                        }`}
                      >
                        <span>{canAttemptBreakthrough ? tr(lang, '修为已满 · 立即渡劫破境', 'Ready · Break Through') : tr(lang, '合掌冲关破境', 'Attempt Breakthrough')}</span>
                        <span className="font-sans text-xs tabular-nums">{cultProgressPct.toFixed(0)}%</span>
                      </button>
                    </div>

                    {/* 2x3 Quick Actions */}
                    <div className="grid grid-cols-2 gap-2.5 pt-3.5 border-t border-[#ded3bf] font-sans">
                      <button
                        onClick={cmdGatherPrimal}
                        className="h-11 lg:h-10 px-3.5 rounded-xl border border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-emerald-400/40 hover:bg-[#2e6f5e]/10 text-[13px] text-[#24614f] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>寻山采药</span>
                        <ChevronRight size={15} className="opacity-60" />
                      </button>
                      <button
                        onClick={cmdMineStones}
                        className="h-11 lg:h-10 px-3.5 rounded-xl border border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-amber-400/40 hover:bg-[#8f6b2e]/10 text-[13px] text-[#7f5b1d] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>灵脉开采</span>
                        <ChevronRight size={15} className="opacity-60" />
                      </button>
                      <button
                        onClick={cmdRest}
                        className="h-11 lg:h-10 px-3.5 rounded-xl border border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-cyan-400/40 hover:bg-cyan-500/10 text-[13px] text-[#1f5c6b] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>吐纳息气</span>
                        <ChevronRight size={15} className="opacity-60" />
                      </button>
                      <button
                        onClick={() => { playSound('click', isMuted); setActiveModal('shop'); }}
                        className="h-11 lg:h-10 px-3.5 rounded-xl border border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-amber-300/40 hover:bg-[#8f6b2e]/10 text-[13px] text-[#26211b] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>万宝坊市</span>
                        <ChevronRight size={15} className="opacity-60" />
                      </button>
                      <button
                        onClick={() => setActiveModal('cave')}
                        className={`h-11 lg:h-10 px-3.5 rounded-xl border text-[13px] flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap ${
                          S.gardenPlot === 2 && (S.gardenTurnsLeft ?? 0) <= 0
                            ? 'border-emerald-400/55 bg-emerald-500/12 text-[#1e5444] hover:border-emerald-300'
                            : S.seclusion?.active
                              ? 'border-[#a63a2a]/55 bg-[#4a3560]/10 text-[#4a3261] hover:border-purple-300'
                              : 'border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-amber-400/40 hover:bg-[#8f6b2e]/10 text-[#26211b]'
                        }`}
                      >
                        <span className="truncate tabular-nums">
                          {S.gardenPlot === 2 && (S.gardenTurnsLeft ?? 0) <= 0
                            ? tr(lang, '洞府 · 药园可采', 'Cave · Herbs Ready')
                            : S.seclusion?.active
                              ? `${tr(lang, '闭关中', 'Secluding')} · ${formatCountdown(S.seclusion.endTime - nowMs)}`
                              : `${tr(lang, '洞府', 'Cave')} · ${caveCurrent.name}`}
                        </span>
                        <ChevronRight size={15} className="opacity-60 shrink-0" />
                      </button>
                      <button
                        onClick={() => setActiveModal('formations')}
                        className={`h-11 lg:h-10 px-3.5 rounded-xl border text-[13px] flex items-center justify-between transition-all cursor-pointer whitespace-nowrap ${
                          activeSynergies.length > 0
                            ? 'border-amber-400/55 bg-[#8f6b2e]/10 text-[#6e4f19] shadow-[0_0_14px_rgba(251,191,36,0.18)] hover:border-amber-300'
                            : 'border-[#d3c5ad] bg-[#f3ece0]/75 hover:border-[#a63a2a]/45 text-[#26211b]'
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
                } lg:block pt-2 lg:pt-5 lg:border-t border-[#d8ccb7]`}>
                  <div className="flex items-center justify-between mb-3.5">
                    <h4 className="text-sm font-semibold text-[#383128] tracking-wider flex items-center gap-2">
                      <BookOpen size={15} className="text-[#a63a2a]" />
                      <span>已铭刻心法</span>
                    </h4>
                    <span className="text-xs text-[#6b5f4f] font-sans tabular-nums">{S.heartMethods.length} 部</span>
                  </div>
                  {S.heartMethods.length === 0 ? (
                    <div className="py-6 px-5 rounded-xl border border-dashed border-[#cfc0a7] text-center text-[13px] text-[#6b5f4f] font-sans">
                      暂无铭刻心法，可前往万宝坊市购入并在乾坤袋中参悟。
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 lg:gap-3">
                      {S.heartMethods.map(hm => {
                        const hmEn = HEART_METHOD_EN[hm.id];
                        return (
                        <div key={hm.id} className="p-3 lg:p-3.5 rounded-xl border border-[#d3c5ad] bg-[#fbf8f1] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-[#583b73] truncate">{lang === 'en' && hmEn ? hmEn.name : hm.name}</p>
                            <p className="text-xs text-[#6b5f4f] font-sans truncate mt-0.5">{lang === 'en' && hmEn ? hmEn.desc : hm.desc}</p>
                          </div>
                          <button
                            onClick={() => {
                              playSound('click', isMuted);
                              setS(prev => ({
                                ...prev,
                                heartMethods: prev.heartMethods.filter(h => h.id !== hm.id),
                                inv: [...prev.inv, { id: hm.id, qty: 1 }]
                              }));
                              addLog(tr(lang, `剥离【${hm.name}】心法，残印返回乾坤袋。`, `Unequipped [${hmEn?.name || hm.name}].`), 'system');
                            }}
                            className="text-xs text-[#a63a2a] hover:text-[#942f21] shrink-0 cursor-pointer font-sans"
                          >
                            {tr(lang, '卸下', 'Off')}
                          </button>
                        </div>
                        );
                      })}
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
                    {SECTS.map(s => {
                      const sEn = SECT_EN[s.id];
                      return (
                        <div key={s.id} className="p-3.5 lg:p-5 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-col justify-between gap-3 lg:gap-4">
                          <div>
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-sm lg:text-base font-bold" style={{ color: s.color }}>{lang === 'en' && sEn ? sEn.name : s.name}</span>
                              <span className="text-[11px] lg:text-xs text-[#6b5f4f] font-sans">{tr(lang, '需 ', 'Req ')}{realmLabel(lang, s.needRealm, REALMS[s.needRealm].name)}</span>
                            </div>
                            <p className="text-xs lg:text-[13px] text-[#574d3f] mt-1.5 lg:mt-2 font-sans leading-relaxed">{lang === 'en' && sEn ? sEn.desc : s.desc}</p>
                          </div>
                          <button
                            onClick={() => joinSect(s.id)}
                            className="h-9 lg:h-10 px-3 lg:px-4 rounded-xl border border-[#cfc0a7] hover:border-emerald-400/40 hover:bg-[#2e6f5e]/10 text-xs lg:text-[13px] text-[#26211b] hover:text-[#24614f] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {tr(lang, '拜入宗门', 'Join Sect')}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3 lg:space-y-5">
                    {/* Sect Header Bar */}
                    <div className="p-3.5 lg:p-5 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2.5 lg:gap-4">
                      <div>
                        <h4 className="text-sm lg:text-base font-bold text-[#a63a2a]">
                          {currentSect ? (lang === 'en' ? (SECT_EN[currentSect.id]?.name || currentSect.name) : currentSect.name) : ''}
                        </h4>
                        <p className="text-xs lg:text-[13px] text-[#574d3f] font-sans mt-0.5 lg:mt-1 tabular-nums">
                          {lang === 'en' ? (SECT_RANK_EN[S.sectRank] || 'Disciple') : ['外门弟子', '内门执事', '宗门长老', '隐世宗主'][S.sectRank]} · {tr(lang, '贡献', 'Contrib')} <span className="text-[#7f5b1d] font-semibold">{S.sectContribute}</span> · {tr(lang, '任务', 'Quests')} {S.sectMissions} · {tr(lang, '大比', 'Wins')} {S.tournamentWins}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 font-sans">
                        <button
                          onClick={promoteSect}
                          className="h-8 lg:h-9 px-3 lg:px-4 rounded-xl border border-amber-400/35 bg-[#8f6b2e]/10 hover:bg-[#8f6b2e]/16 text-[#7f5b1d] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap"
                        >
                          {S.sectRank >= 3 ? tr(lang, '已至宗主', 'Max Rank') : `${tr(lang, '晋升', 'Promote')} (${[400, 1500, 4500][S.sectRank]})`}
                        </button>
                        <button
                          onClick={leaveSect}
                          className="h-8 lg:h-9 px-3 lg:px-4 rounded-xl border border-rose-500/30 bg-[#a63a2a]/10 hover:bg-[#a63a2a]/16 text-[#942f21] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap"
                        >
                          {tr(lang, '退出宗门', 'Leave')}
                        </button>
                      </div>
                    </div>

                    {/* Sect Sub-Tab Strip */}
                    <div className="grid grid-cols-3 lg:inline-flex items-center gap-1 lg:gap-1.5 p-1 rounded-xl bg-[#efe7d8] border border-[#d8ccb7] font-sans">
                      {([
                        { key: 'overview', label: tr(lang, '宗门事务', 'Affairs') },
                        { key: 'missions', label: tr(lang, '功德悬赏榜', 'Bounties') },
                        { key: 'techs', label: tr(lang, '藏经秘术', 'Techs') },
                      ] as const).map(st => (
                        <button
                          key={st.key}
                          onClick={() => { playSound('click', isMuted); setSectSubTab(st.key); }}
                          className={`h-8 lg:h-9 px-2 lg:px-4 rounded-lg text-xs lg:text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                            sectSubTab === st.key ? 'bg-[#dfd3be] text-[#1f1c17] font-medium' : 'text-[#574d3f] hover:text-[#26211b]'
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
                            className="p-3 lg:p-5 border border-[#d3c5ad] hover:border-amber-400/40 rounded-2xl bg-[#fbf8f1] hover:bg-amber-500/5 text-left transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 lg:gap-3"
                          >
                            <div>
                              <div className="text-[13px] lg:text-sm font-bold text-[#7f5b1d]">领取宗门俸禄</div>
                              <div className="text-[11px] lg:text-xs text-[#6b5f4f] mt-0.5 lg:mt-1 tabular-nums">
                                灵石 +{([160, 400, 950, 2200][S.sectRank] || 160) + S.realm * 25} · 贡献 +{[30, 70, 150, 320][S.sectRank] || 30}
                              </div>
                            </div>
                            <span className={`text-[11px] lg:text-xs shrink-0 tabular-nums ${(S.sectStipendCd || 0) === 0 ? 'text-[#2e6f5e] font-semibold' : 'text-[#6b5f4f]'}`}>
                              {(S.sectStipendCd || 0) === 0 ? '可领取' : `${S.sectStipendCd}回合`}
                            </span>
                          </button>

                          <button
                            onClick={doSectTournament}
                            className="p-3 lg:p-5 border border-[#d3c5ad] hover:border-rose-400/40 rounded-2xl bg-[#fbf8f1] hover:bg-rose-500/5 text-left transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 lg:gap-3"
                          >
                            <div>
                              <div className="text-[13px] lg:text-sm font-bold text-[#942f21]">宗门大比擂台</div>
                              <div className="text-[11px] lg:text-xs text-[#6b5f4f] mt-0.5 lg:mt-1 tabular-nums">
                                胜获 {240 + S.realm * 45 + S.sectRank * 140} 石 · 耗 20 体力
                              </div>
                            </div>
                            <span className={`text-[11px] lg:text-xs shrink-0 tabular-nums ${(S.sectCompetitionCd || 0) === 0 ? 'text-[#2e6f5e] font-semibold' : 'text-[#6b5f4f]'}`}>
                              {(S.sectCompetitionCd || 0) === 0 ? '可参战' : `${S.sectCompetitionCd}回合`}
                            </span>
                          </button>

                          <button
                            onClick={doMasterTeach}
                            className="p-3 lg:p-5 border border-[#d3c5ad] hover:border-[#a63a2a]/45 rounded-2xl bg-[#fbf8f1] hover:bg-purple-500/5 text-left transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 lg:gap-3"
                          >
                            <div>
                              <div className="text-[13px] lg:text-sm font-bold text-[#a63a2a]">师尊传道指点</div>
                              <div className="text-[11px] lg:text-xs text-[#6b5f4f] mt-0.5 lg:mt-1">
                                赐海量修为或悟性 · 耗 10 体力
                              </div>
                            </div>
                            <span className={`text-[11px] lg:text-xs shrink-0 tabular-nums ${(S.masterTeachCd || 0) === 0 ? 'text-[#2e6f5e] font-semibold' : 'text-[#6b5f4f]'}`}>
                              {(S.masterTeachCd || 0) === 0 ? '可请教' : `${S.masterTeachCd}回合`}
                            </span>
                          </button>

                          <button
                            onClick={() => { playSound('click', isMuted); setActiveModal('sectShop'); }}
                            className="p-3 lg:p-5 border border-[#d3c5ad] hover:border-emerald-400/40 rounded-2xl bg-[#fbf8f1] hover:bg-emerald-500/5 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 lg:gap-3"
                          >
                            <div>
                              <div className="text-[13px] lg:text-sm font-bold text-[#24614f]">宗门天库兑换</div>
                              <div className="text-[11px] lg:text-xs text-[#6b5f4f] mt-0.5 lg:mt-1">
                                {SECT_SHOP_ITEMS.length} 种宗门秘藏兑换
                              </div>
                            </div>
                            <ChevronRight size={16} className="text-[#6b5f4f] shrink-0" />
                          </button>
                        </div>

                        {/* Treasury Stone Donation */}
                        <div className="p-3 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 lg:gap-3">
                          <div>
                            <div className="text-[13px] lg:text-sm font-semibold text-[#26211b]">宝库捐献灵石</div>
                            <div className="text-[11px] lg:text-xs text-[#6b5f4f] mt-0.5 lg:mt-1 tabular-nums">
                              以灵石换贡献晋升 · 累计捐献 {S.sectDonateTotal || 0} 石
                            </div>
                          </div>
                          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => donateSectStones(100)}
                              className="h-9 px-3 rounded-xl border border-[#8f6b2e]/40 hover:bg-[#4a3560]/12 text-[#a63a2a] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap tabular-nums"
                            >
                              捐 100 石 (+45)
                            </button>
                            <button
                              onClick={() => donateSectStones(500)}
                              className="h-9 px-3 rounded-xl border border-[#8f6b2e]/40 hover:bg-[#4a3560]/12 text-[#a63a2a] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap tabular-nums"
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
                                <div key={m.id} className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border border-[#d3c5ad] bg-[#fbf8f1] rounded-2xl flex-col sm:flex-row sm:items-center justify-between gap-2 lg:gap-3`}>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 text-[13px] lg:text-sm">
                                      <span className="font-bold text-[#1f1c17]">{lang === 'en' ? (MISSION_EN[m.id]?.name || m.name) : m.name}</span>
                                      <span className="text-[#7d705e]">·</span>
                                      <span className="text-xs text-[#6b5f4f] truncate">{lang === 'en' ? (MISSION_EN[m.id]?.desc || m.desc) : m.desc}</span>
                                    </div>
                                    <div className="text-[11px] lg:text-xs text-[#574d3f] mt-1 lg:mt-1.5 tabular-nums flex flex-wrap items-center gap-2">
                                      <span className="text-[#7f5b1d]">{tr(lang, `灵石 ~${estStones}`, `Stones ~${estStones}`)}</span>
                                      <span className="text-[#a99c87]">·</span>
                                      <span className="text-[#a63a2a]">{tr(lang, `贡献 +${estContrib}`, `Contrib +${estContrib}`)}</span>
                                      <span className="text-[#a99c87]">·</span>
                                      <span className="text-[#20596c]">{tr(lang, `修为 +${estCult}`, `Cult +${estCult}`)}</span>
                                      <span className="text-[#a99c87]">·</span>
                                      <span className="text-[#6b5f4f]">{tr(lang, `体力 ${m.energyCost}`, `Energy ${m.energyCost}`)}</span>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => doSectMission(m)}
                                    className="h-8 lg:h-9 px-3.5 lg:px-4 rounded-xl border border-[#a63a2a]/40 hover:border-purple-400 hover:bg-[#4a3560]/12 text-[#7d281c] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap shrink-0"
                                  >
                                    {tr(lang, '领命前往', 'Accept')}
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
                                className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                              >
                                <ChevronLeft size={14} />
                                <span>{tr(lang, '上一页', 'Prev')}</span>
                              </button>
                              <span className="text-[#6b5f4f] tabular-nums">{sectMissionPage + 1} / {totalMissionPages}</span>
                              <button
                                type="button"
                                disabled={sectMissionPage >= totalMissionPages - 1}
                                onClick={() => setSectMissionPage(p => Math.min(totalMissionPages - 1, p + 1))}
                                className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                              >
                                <span>{tr(lang, '下一页', 'Next')}</span>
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
                                <div key={tech.id} className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3.5 lg:p-4 border rounded-2xl bg-[#fbf8f1] justify-between items-center gap-3 ${isActive ? 'border-emerald-500/40' : 'border-[#d3c5ad]'}`}>
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-[#1f1c17] truncate">
                                      {lang === 'en' ? (SECT_TECH_EN[tech.id]?.name || tech.name) : tech.name}
                                      <span className="ml-2 text-[11px] font-normal text-[#6b5f4f] font-sans">
                                        {tech.sect === S.sect ? tr(lang, '本宗秘传', 'Sect') : tr(lang, '通用秘术', 'General')}
                                      </span>
                                    </p>
                                    <p className="text-xs text-[#6b5f4f] font-sans mt-1 truncate">{lang === 'en' ? (SECT_TECH_EN[tech.id]?.desc || tech.desc) : tech.desc}</p>
                                  </div>
                                  <button
                                    onClick={() => trainSectTech(tech)}
                                    disabled={isActive}
                                    className={`h-9 px-3.5 rounded-xl text-xs lg:text-[13px] border font-sans transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                      isActive
                                        ? 'border-emerald-500/30 text-[#2e6f5e] bg-[#2e6f5e]/10 cursor-default'
                                        : isLearned
                                          ? 'border-sky-400/35 text-[#20596c] hover:bg-[#1f5763]/12'
                                          : 'border-[#8f6b2e]/40 text-[#a63a2a] hover:bg-[#4a3560]/12'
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
                                className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                              >
                                <ChevronLeft size={14} />
                                <span>上一页</span>
                              </button>
                              <span className="text-[#6b5f4f] tabular-nums">{sectTechPage + 1} / {totalTechPages}</span>
                              <button
                                type="button"
                                disabled={sectTechPage >= totalTechPages - 1}
                                onClick={() => setSectTechPage(p => Math.min(totalTechPages - 1, p + 1))}
                                className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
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
                  <div className="p-3.5 lg:p-5 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-wrap justify-between items-center gap-2.5 lg:gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-[#1f5c6b] tracking-wider">
                        {tr(lang, `天火玄鼎 · Lv.${S.alchemyLv}`, `Alchemy Furnace · Lv.${S.alchemyLv}`)}
                      </h4>
                      <p className="text-xs text-[#574d3f] font-sans mt-0.5 lg:mt-1 tabular-nums">
                        {tr(lang, `经验 ${S.alchemyExp}/${S.alchemyLv * 50} · 丹方 ${S.recipes.length}/${RECIPES.length} · 灵草 ${countItem('herb')}`, `EXP ${S.alchemyExp}/${S.alchemyLv * 50} · Recipes ${S.recipes.length}/${RECIPES.length} · Herbs ${countItem('herb')}`)}
                      </p>
                    </div>
                    <button
                      onClick={toggleAlchemyAuto}
                      className={`h-8 lg:h-9 px-3 lg:px-4 rounded-xl border text-xs lg:text-[13px] font-sans transition-colors whitespace-nowrap cursor-pointer ${
                        S.autoAlchemy
                          ? 'border-emerald-400/40 text-[#24614f] bg-[#2e6f5e]/10'
                          : 'border-[#cfc0a7] text-[#574d3f] hover:text-[#26211b]'
                      }`}
                    >
                      {S.autoAlchemy ? tr(lang, '自动炼丹：开启', 'Auto Brew: ON') : tr(lang, '自动炼丹：关闭', 'Auto Brew: OFF')}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-2 gap-2.5 lg:gap-3.5">
                    {RECIPES.map((rcp, rcpIdx) => {
                      const inPage = rcpIdx >= alchemyPage * 6 && rcpIdx < (alchemyPage + 1) * 6;
                      const learned = S.recipes.includes(rcp.id);
                      const herbCount = countItem('herb');
                      const canCraft = learned && herbCount >= rcp.need;

                      const brewPill = (requestedQty = 1) => {
                        const maxQty = Math.floor(herbCount / rcp.need);
                        const qty = Math.min(requestedQty === -1 ? maxQty : requestedQty, maxQty);
                        if (qty <= 0) {
                          addLog(tr(lang, '囊空如洗，并无足量灵草支持炼制。', 'Not enough herbs to brew.'), 'danger');
                          return;
                        }
                        playSound('loot', isMuted);
                        let nextInv = S.inv.map(x => ({ ...x }));
                        const idx = nextInv.findIndex(x => x.id === 'herb');
                        if (idx !== -1) {
                          nextInv[idx].qty -= rcp.need * qty;
                          if (nextInv[idx].qty <= 0) nextInv = nextInv.filter(x => x.id !== 'herb');
                        }

                        const formBonus = getFormationBonus();
                        const sectTech = getSectTechBonus();
                        const sectAlchBonus = (S.sect === 'dan' ? 0.12 : 0) + (sectTech.effect === 'alchemy' && sectTech.val ? sectTech.val : 0) + (formBonus.alchemy || 0);
                        const alchBonus = Math.min(3, Math.floor((S.alchemyLv - 1) / 2)) * 0.05 + sectAlchBonus;

                        let totalYield = 0;
                        let totalExt = 0;
                        let bestQ = '中品';
                        for (let i = 0; i < qty; i++) {
                          const roll = Math.random() - S.luck * 0.005 - alchBonus;
                          const yields = rcp.yield + (S.sect === 'dan' ? 1 : 0) + (Math.random() < S.luck * 0.012 ? 1 : 0);
                          let bonusYield = 0;
                          if (roll < 0.04) {
                            bonusYield = 1;
                            totalExt += 1;
                            bestQ = '九重仙迹极品';
                          } else if (roll < 0.2 && bestQ === '中品') {
                            bestQ = '上品';
                          }
                          totalYield += yields + bonusYield;
                        }
                        if (totalExt > 0) {
                          addLog(tr(lang, `✦✦ 祥瑞紫光耀九天！炼出极品灵丹 ×${totalExt}！✦✦`, `✦✦ Brewed ${totalExt} Extreme quality pill(s)! ✦✦`), 'gold');
                        }

                        const existing = nextInv.find(x => x.id === rcp.result);
                        if (existing) existing.qty += totalYield;
                        else nextInv.push({ id: rcp.result, qty: totalYield });

                        const expAdded = (10 + rcp.need * 5) * qty;
                        let nextExp = S.alchemyExp + expAdded;
                        let nextLv = S.alchemyLv;
                        while (nextLv < 10 && nextExp >= nextLv * 50) {
                          nextExp -= nextLv * 50;
                          nextLv++;
                          addLog(`[功德满载] 丹火境界升华，修习成十方炼丹天师 Lv ${nextLv}！`, 'success');
                        }

                        setS(prev => ({
                          ...prev,
                          inv: nextInv,
                          totalAlchemy: prev.totalAlchemy + qty,
                          alchemyExp: nextExp,
                          alchemyLv: nextLv,
                          extremePills: prev.extremePills + totalExt
                        }));

                        const resDef = ITEMS.find(x => x.id === rcp.result);
                        addLog(
                          tr(
                            lang,
                            `融晶炼火！炼制 ${qty} 炉得【${resDef?.name}】×${totalYield} [最高: ${bestQ}]，经验 +${expAdded}。`,
                            `Brewed ${qty}× batch → ${resDef ? itemName(lang, resDef.id, resDef.name) : rcp.result} ×${totalYield} (EXP +${expAdded}).`
                          ),
                          'success'
                        );
                      };
                      const maxBrewQty = Math.floor(herbCount / rcp.need);

                      return (
                        <div key={rcp.id} className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border rounded-2xl bg-[#fbf8f1] flex-col sm:flex-row sm:items-center justify-between gap-2 lg:gap-3 ${learned ? 'border-[#d3c5ad]' : 'border-dashed border-[#ded3bf] opacity-50'}`}>
                          <div className="min-w-0">
                            <span className="text-[13px] lg:text-sm font-bold text-[#26211b] block truncate">{lang === 'en' ? (RECIPE_EN[rcp.id]?.name || rcp.name) : rcp.name}</span>
                            <span className="text-[11px] lg:text-xs text-[#6b5f4f] font-sans mt-0.5 lg:mt-1 block truncate">{lang === 'en' ? (RECIPE_EN[rcp.id]?.desc || rcp.desc) : rcp.desc}</span>
                          </div>
                          {learned ? (
                            <div className="flex items-center gap-1.5 shrink-0 font-sans">
                              <button
                                onClick={() => brewPill(1)}
                                className={`h-8 lg:h-9 px-2.5 lg:px-3 rounded-xl text-xs border transition-colors whitespace-nowrap cursor-pointer ${
                                  canCraft
                                    ? 'border-emerald-400/40 text-[#24614f] bg-[#2e6f5e]/10 hover:bg-[#2e6f5e]/16'
                                    : 'border-[#d8ccb7] text-[#6b5f4f] cursor-not-allowed'
                                }`}
                              >
                                {canCraft ? tr(lang, `炼制 (${rcp.need})`, `Brew (${rcp.need})`) : tr(lang, `缺草 (${rcp.need})`, `Need ${rcp.need}`)}
                              </button>
                              {maxBrewQty >= 2 && (
                                <button
                                  onClick={() => brewPill(5)}
                                  className="h-8 lg:h-9 px-2 rounded-xl text-[11px] border border-emerald-400/30 text-[#1e5444] bg-emerald-500/[0.07] hover:bg-[#2e6f5e]/16 cursor-pointer"
                                  title={tr(lang, '批量炼制 5 炉', 'Brew up to 5×')}
                                >
                                  ×{Math.min(5, maxBrewQty)}
                                </button>
                              )}
                              {maxBrewQty >= 6 && (
                                <button
                                  onClick={() => brewPill(-1)}
                                  className="h-8 lg:h-9 px-2 rounded-xl text-[11px] border border-amber-400/35 text-[#6e4f19] bg-amber-500/[0.08] hover:bg-[#8f6b2e]/16 cursor-pointer"
                                  title={tr(lang, '一键全部炼制', 'Brew Max')}
                                >
                                  {tr(lang, '全炼', 'Max')}
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-[#7d705e] font-sans shrink-0">{tr(lang, '未解锁', 'Locked')}</span>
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
                        className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                      >
                        <ChevronLeft size={14} />
                        <span>上一页</span>
                      </button>
                      <span className="text-[#6b5f4f] tabular-nums">{alchemyPage + 1} / {totalAlchemyPages}</span>
                      <button
                        type="button"
                        disabled={alchemyPage >= totalAlchemyPages - 1}
                        onClick={() => setAlchemyPage(p => Math.min(totalAlchemyPages - 1, p + 1))}
                        className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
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
                  <div className="p-3.5 lg:p-5 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] space-y-3">
                    <div className="flex flex-wrap justify-between items-center gap-2.5">
                      <div>
                        <h4 className="text-sm font-bold text-[#7f5b1d] tracking-wider flex items-center gap-2">
                          <Hammer size={15} className="text-[#8f6b2e]" />
                          <span>{tr(lang, `离火炼器坊 · Lv.${artifactLv}`, `Artifact Forge · Lv.${artifactLv}`)}</span>
                        </h4>
                        <p className="text-xs text-[#574d3f] font-sans mt-0.5 lg:mt-1 tabular-nums">
                          {tr(lang, `经验 ${artifactExp}/${artifactLv * 60} · 图谱 ${ownedBps.length}/${ARTIFACT_BLUEPRINTS.length} · 已铸 ${S.totalForged || 0} 件 · 灵石 ${S.stones}`, `EXP ${artifactExp}/${artifactLv * 60} · BPs ${ownedBps.length}/${ARTIFACT_BLUEPRINTS.length} · Forged ${S.totalForged || 0} · Stones ${S.stones}`)}
                        </p>
                      </div>
                      <div className="inline-flex p-1 rounded-xl bg-[#ebe2d2] border border-[#d8ccb7] font-sans">
                        <button
                          type="button"
                          onClick={() => { playSound('click', isMuted); setArtifactSubTab('forge'); }}
                          className={`h-7 lg:h-8 px-2.5 lg:px-3.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                            artifactSubTab === 'forge' ? 'bg-[#8f6b2e]/16 text-[#6e4f19] font-medium' : 'text-[#574d3f] hover:text-[#26211b]'
                          }`}
                        >
                          <Hammer size={12} />
                          <span>{tr(lang, '图谱铸造', 'Forge')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { playSound('click', isMuted); setArtifactSubTab('enchant'); }}
                          className={`h-7 lg:h-8 px-2.5 lg:px-3.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                            artifactSubTab === 'enchant' ? 'bg-[#4a3560]/14 text-[#4a3261] font-medium' : 'text-[#574d3f] hover:text-[#26211b]'
                          }`}
                        >
                          <Sparkles size={12} />
                          <span>{tr(lang, '淬炼附魔', 'Enchant')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { playSound('click', isMuted); setArtifactSubTab('reforge'); }}
                          className={`h-7 lg:h-8 px-2.5 lg:px-3.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                            artifactSubTab === 'reforge' ? 'bg-[#2e6f5e]/15 text-[#225849] font-medium' : 'text-[#574d3f] hover:text-[#26211b]'
                          }`}
                        >
                          <RefreshCw size={12} />
                          <span>{tr(lang, '洗炼', 'Reforge')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { playSound('click', isMuted); setArtifactSubTab('tribulation'); }}
                          className={`h-7 lg:h-8 px-2.5 lg:px-3.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                            artifactSubTab === 'tribulation' ? 'bg-[#a63a2a]/16 text-[#7d261a] font-medium' : 'text-[#574d3f] hover:text-[#26211b]'
                          }`}
                        >
                          <Crown size={12} />
                          <span>{tr(lang, '本命神兵', 'Relics')}</span>
                        </button>
                      </div>
                    </div>

                    {/* Material Strip */}
                    {artifactSubTab === 'forge' ? (
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-2 border-t border-[#ded3bf] font-sans">
                        {oreIds.map(id => {
                          const def = ITEMS.find(x => x.id === id);
                          const qty = countItem(id);
                          return (
                            <div key={id} className="px-2 py-1.5 rounded-lg bg-[#f3ece0]/85 border border-[#ded3bf] flex items-center justify-between gap-1 text-[11px]">
                              <span className={`truncate ${qty > 0 ? 'text-[#733c17]' : 'text-[#6b5f4f]'}`}>{def?.name || id}</span>
                              <span className={`tabular-nums shrink-0 ${qty > 0 ? 'text-[#7f5b1d] font-medium' : 'text-[#7d705e]'}`}>{qty}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-2 border-t border-[#ded3bf] font-sans">
                        {[
                          { id: 'stone_up', label: '玄铁精粹' },
                          { id: 'stone_high', label: '天外陨铁' },
                          { id: 'enchant_stone', label: '附魔石' },
                          { id: 'enchant_crystal', label: '附魔水晶' },
                        ].map(m => {
                          const qty = countItem(m.id);
                          return (
                            <div key={m.id} className="px-2.5 py-1.5 rounded-lg bg-[#f3ece0]/85 border border-[#ded3bf] flex items-center justify-between text-[11px]">
                              <span className={qty > 0 ? 'text-[#383128]' : 'text-[#6b5f4f]'}>{m.label}</span>
                              <span className={`tabular-nums font-medium ${qty > 0 ? 'text-[#583b73]' : 'text-[#7d705e]'}`}>{qty}</span>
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
                              className={`${inPage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border rounded-2xl bg-[#fbf8f1] flex-col justify-between gap-2.5 ${
                                learned ? 'border-[#d3c5ad]' : 'border-dashed border-[#ded3bf] opacity-55'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    {isWeapon ? <Sword size={13} className="text-[#a63a2a] shrink-0" /> : <Shield size={13} className="text-[#2e6f5e] shrink-0" />}
                                    <span className="text-[13px] lg:text-sm font-bold text-[#1f1c17] truncate">
                                      {resultItem ? itemName(lang, resultItem.id, resultItem.name) : bp.name}
                                    </span>
                                    <span className="text-[11px] text-[#6b5f4f] font-sans shrink-0">
                                      · {isWeapon ? tr(lang, '武器', 'Weapon') : tr(lang, '护甲', 'Armor')}
                                    </span>
                                  </div>
                                  <p className="text-[11px] lg:text-xs text-[#7f5b1d]/90 font-sans mt-1">
                                    {resultItem ? itemDesc(lang, resultItem.id, resultItem.desc) : ''} · {tr(lang, `需炼器 Lv.${bp.minLevel}`, `Forge Lv.${bp.minLevel}`)}
                                  </p>
                                </div>
                                {learned ? (
                                  <div className="flex items-center gap-1.5 shrink-0 font-sans">
                                    <button
                                      type="button"
                                      onClick={() => craftArtifact(bp, 1)}
                                      className={`h-8 lg:h-9 px-2.5 lg:px-3 rounded-xl text-xs border transition-colors whitespace-nowrap cursor-pointer ${
                                        canForge
                                          ? 'border-amber-400/50 text-[#6e4f19] bg-[#8f6b2e]/14 hover:bg-amber-500/25'
                                          : 'border-[#d8ccb7] text-[#6b5f4f] hover:border-[#c1b094]'
                                      }`}
                                    >
                                      {!lvOk ? tr(lang, `需Lv.${bp.minLevel}`, `Lv.${bp.minLevel}`) : tr(lang, '铸造', 'Forge')}
                                    </button>
                                    {canForge && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => craftArtifact(bp, 5)}
                                          className="h-8 lg:h-9 px-2 rounded-xl text-[11px] border border-amber-400/35 text-[#6e4f19] bg-amber-500/[0.08] hover:bg-[#8f6b2e]/16 cursor-pointer"
                                          title={tr(lang, '最多连铸 5 件', 'Forge up to 5×')}
                                        >
                                          ×5
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => craftArtifact(bp, -1)}
                                          className="h-8 lg:h-9 px-2 rounded-xl text-[11px] border border-rose-400/35 text-[#7d261a] bg-rose-500/[0.08] hover:bg-[#a63a2a]/16 cursor-pointer"
                                          title={tr(lang, '一键铸造全部可用材料', 'Forge Max')}
                                        >
                                          {tr(lang, '全铸', 'Max')}
                                        </button>
                                      </>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-xs text-[#7d705e] font-sans shrink-0 flex items-center gap-1">
                                    <Lock size={11} />
                                    <span>{tr(lang, '未解锁', 'Locked')}</span>
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2 border-t border-[#ded3bf] text-[11px] font-sans">
                                {bp.materials.map(m => {
                                  const mDef = ITEMS.find(x => x.id === m.id);
                                  const owned = countItem(m.id);
                                  const ok = owned >= m.qty;
                                  return (
                                    <span key={m.id} className={`tabular-nums ${ok ? 'text-[#24614f]/90' : 'text-[#6b5f4f]'}`}>
                                      {mDef ? itemName(lang, mDef.id, mDef.name) : m.id} {owned}/{m.qty}
                                    </span>
                                  );
                                })}
                                <span className={`tabular-nums ml-auto ${S.stones >= bp.stoneCost ? 'text-[#7f5b1d]/90' : 'text-[#a63a2a]/80'}`}>
                                  {bp.stoneCost} {tr(lang, '灵石', 'Stones')}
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
                            className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                          >
                            <ChevronLeft size={14} />
                            <span>上一页</span>
                          </button>
                          <span className="text-[#6b5f4f] tabular-nums">{safeForgePage + 1} / {totalForgePages}</span>
                          <button
                            type="button"
                            disabled={safeForgePage >= totalForgePages - 1}
                            onClick={() => setArtifactPage(p => Math.min(totalForgePages - 1, p + 1))}
                            className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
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
                      <div className="px-3 py-2 rounded-xl border border-purple-400/20 bg-purple-500/[0.05] text-[11px] font-sans text-[#4a3261]/90">
                        {tr(
                          lang,
                          '✦ 铭纹法则：仅【已装备】兵甲的附魔铭纹会计入人物战力面板；储物袋中未装备的铭纹暂不生效。',
                          '✦ Enchant Rule: Only enchantments on currently equipped gear contribute to your combat stats.'
                        )}
                      </div>
                      {gearEntries.length === 0 ? (
                        <div className="p-8 border border-dashed border-[#cfc0a7] rounded-2xl bg-[#fbf8f1] text-center space-y-1.5">
                          <p className="text-sm text-[#574d3f]">{tr(lang, '暂无可淬炼的武器或护甲', 'No weapons or armor to refine')}</p>
                          <p className="text-xs text-[#7d705e] font-sans">
                            {tr(lang, '可前往【图谱铸造】锻造兵甲，或在万宝坊市、秘境中获取装备。', 'Forge gear in the Forge tab, or obtain gear from the Market and Realms.')}
                          </p>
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
                            const statLabel = itemDef.effect === 'atk'
                              ? tr(lang, '攻击', 'ATK')
                              : itemDef.effect === 'def'
                                ? tr(lang, '防御', 'DEF')
                                : itemDef.effect === 'hp'
                                  ? tr(lang, '生命', 'HP')
                                  : tr(lang, '修炼', 'Cult');
                            const meta = getItemDisplayMeta(itemDef);

                            const upMatId = lv < 5 ? 'stone_up' : 'stone_high';
                            const upMatName = lv < 5 ? tr(lang, '玄铁', 'Iron') : tr(lang, '陨铁', 'Meteor');
                            const upMatQty = lv < 5 ? 1 + Math.floor(lv / 2) : 1 + Math.floor((lv - 5) / 2);
                            const upStoneCost = (lv + 1) * (lv < 5 ? 120 : 280);
                            const canUpgrade = lv < 10 && countItem(upMatId) >= upMatQty && S.stones >= upStoneCost;

                            const canStoneEnch = enchantStoneCount > 0 && S.stones >= 150;
                            const canCrystalEnch = enchantCrystalCount > 0 && S.stones >= 400;

                            return (
                              <div key={id} className="p-3.5 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-col gap-3">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className={`text-[13px] lg:text-sm font-bold ${meta.color}`}>{itemName(lang, itemDef.id, itemDef.name)}</span>
                                      {lv > 0 && <span className="text-xs text-[#20596c] font-sans tabular-nums">+{lv}</span>}
                                      <span className={`text-[11px] font-sans ${equipped ? 'text-[#7f5b1d]' : 'text-[#6b5f4f]'}`}>
                                        · {equipped ? tr(lang, '已装备', 'Equipped') : tr(lang, '储物袋', 'In Bag')}
                                      </span>
                                    </div>
                                    <div className="text-xs text-[#574d3f] font-sans mt-1 flex items-center gap-2 flex-wrap tabular-nums">
                                      <span>{statLabel} {scaledVal}</span>
                                      {ench && (
                                        <span className={equipped ? 'text-[#583b73]' : 'text-[#6b5f4f]'}>
                                          · {tr(lang, '铭纹', 'Ench')} [{ench.type} +{ench.bonus}] ({equipped ? tr(lang, '生效中', 'Active') : tr(lang, '未装备', 'Inactive')})
                                        </span>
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
                                        ? 'border-[#ded3bf] text-[#7d705e] cursor-not-allowed'
                                        : canUpgrade
                                          ? 'border-sky-400/45 text-[#1d4c5c] bg-sky-500/10 hover:bg-sky-500/20'
                                          : 'border-[#d3c5ad] text-[#6b5f4f] hover:border-[#baa88b]'
                                    }`}
                                    title={lv >= 10 ? tr(lang, '已达最高强化等级', 'Max level') : tr(lang, `消耗${upMatName}×${upMatQty} + ${upStoneCost}灵石`, `Costs ${upMatName}×${upMatQty} + ${upStoneCost}`)}
                                  >
                                    {lv >= 10 ? tr(lang, '已满阶', 'MAX') : `${tr(lang, '强化', 'Up')}(${upMatName}${upMatQty})`}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => triggerEnchantment(id, 'enchant_stone')}
                                    className={`h-8 px-2 rounded-lg text-[11px] border transition-colors whitespace-nowrap cursor-pointer ${
                                      canStoneEnch
                                        ? 'border-[#a63a2a]/45 text-[#4a3261] bg-[#4a3560]/10 hover:bg-[#4a3560]/14'
                                        : 'border-[#d3c5ad] text-[#6b5f4f] hover:border-[#baa88b]'
                                    }`}
                                    title={tr(lang, '消耗附魔石×1 + 150灵石（随机 +4~15）', 'Stone×1 + 150 (+4~15)')}
                                  >
                                    {tr(lang, '附魔石(150)', 'Stone(150)')}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => triggerEnchantment(id, 'enchant_crystal')}
                                    className={`h-8 px-2 rounded-lg text-[11px] border transition-colors whitespace-nowrap cursor-pointer ${
                                      canCrystalEnch
                                        ? 'border-amber-400/45 text-[#6e4f19] bg-[#8f6b2e]/10 hover:bg-[#8f6b2e]/16'
                                        : 'border-[#d3c5ad] text-[#6b5f4f] hover:border-[#baa88b]'
                                    }`}
                                    title={tr(lang, '消耗附魔水晶×1 + 400灵石（随机 +10~34）', 'Crystal×1 + 400 (+10~34)')}
                                  >
                                    {tr(lang, '水晶(400)', 'Crystal(400)')}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* REFORGE AFFIX SUB-TAB */}
                  {artifactSubTab === 'reforge' && (
                    <ReforgePanel
                      lang={lang}
                      state={S}
                      stoneCost={REFORGE_STONE_COST}
                      oreCost={REFORGE_ORE_COST}
                      ownedOre={countItem('ore_star_silver')}
                      onReforge={handleReforgeItem}
                    />
                  )}

                  {/* TRIBULATION WEAPONS SUB-TAB */}
                  {artifactSubTab === 'tribulation' && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.05] text-xs font-sans text-[#7d261a]/90 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          {tr(
                            lang,
                            '元婴期（第12重）后可祭炼本命渡劫神兵，每件永久提供高额属性及 +3% 破境/渡劫成功率。',
                            'Unlocks at Nascent Soul (Realm 12). Each bound relic permanently boosts stats and grants +3% Breakthrough chance.'
                          )}
                        </span>
                        <span className="tabular-nums text-[#7f5b1d] font-medium shrink-0">
                          {tr(lang, `已祭炼 ${tribWeaponBonus.count}/${TRIBULATION_WEAPONS.length} · 破境 +${Math.round(tribWeaponBonus.btBonus * 100)}%`, `Bound ${tribWeaponBonus.count}/${TRIBULATION_WEAPONS.length} · BT +${Math.round(tribWeaponBonus.btBonus * 100)}%`)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 lg:gap-3.5">
                        {TRIBULATION_WEAPONS.map(tw => {
                          const owned = Boolean(S.tribulationWeapons?.[tw.id]);
                          const unlocked = S.realm >= 12;
                          const canBuy = unlocked && !owned && S.stones >= tw.price;
                          const twEn = TRIB_WEAPON_EN[tw.id];
                          return (
                            <div
                              key={tw.id}
                              className={`p-4 border rounded-2xl bg-[#fbf8f1] flex flex-col justify-between gap-3 ${
                                owned
                                  ? 'border-amber-400/50 bg-[#8f6b2e]/[0.08]'
                                  : unlocked
                                    ? 'border-[#cfc0a7]'
                                    : 'border-dashed border-[#d8ccb7] opacity-55'
                              }`}
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-bold text-[#6e4f19] flex items-center gap-1.5">
                                    <Crown size={14} className="text-[#8f6b2e]" />
                                    {lang === 'en' && twEn ? twEn.name : tw.name}
                                  </span>
                                  {owned && (
                                    <span className="text-[11px] font-sans text-[#24614f]">{tr(lang, '已认主', 'Bound')}</span>
                                  )}
                                </div>
                                <p className="text-xs text-[#574d3f] font-sans">
                                  {lang === 'en' && twEn ? twEn.desc : tw.desc}
                                </p>
                                <div className="flex flex-wrap gap-2 text-[11px] font-sans pt-1 tabular-nums">
                                  {tw.atk && <span className="text-[#942f21]">{tr(lang, '攻击', 'ATK')} +{tw.atk}</span>}
                                  {tw.def && <span className="text-[#246153]">{tr(lang, '防御', 'DEF')} +{tw.def}</span>}
                                  {tw.hp && <span className="text-[#24614f]">{tr(lang, '生命', 'HP')} +{tw.hp}</span>}
                                  <span className="text-[#7f5b1d]">{tr(lang, '破境', 'BT')} +3%</span>
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={owned || !unlocked}
                                onClick={() => buyTribulationWeapon(tw)}
                                className={`h-9 w-full rounded-xl border text-xs font-sans transition-colors cursor-pointer tabular-nums ${
                                  owned
                                    ? 'border-emerald-400/30 text-[#24614f]/80 cursor-default'
                                    : canBuy
                                      ? 'border-amber-400/50 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-amber-500/25'
                                      : 'border-[#d3c5ad] text-[#6b5f4f] cursor-not-allowed'
                                }`}
                              >
                                {owned
                                  ? tr(lang, '已祭炼完成', 'Already Bound')
                                  : !unlocked
                                    ? tr(lang, `需元婴初期 (${REALMS[12].name})`, `Requires ${REALMS[12].name}`)
                                    : `${tr(lang, '祭炼神兵', 'Bind Relic')} · ${tw.price} ${tr(lang, '灵石', 'Stones')}`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* 4. ADVENTURE VIEW */}
            {activeTab === 'adventure' && (() => {
              const maxHp = calcMaxHp();
              const maxSp = calcMaxSp();
              const dh = getDaoHeartBonus();
              const spCostMult = Math.max(0.5, 1 + (dh.spCostBonus || 0));
              const playerHpPct = Math.max(0, Math.min(100, (S.hp / Math.max(1, maxHp)) * 100));
              const playerSpPct = Math.max(0, Math.min(100, (S.sp / Math.max(1, maxSp)) * 100));

              return (
                <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-4 overflow-y-auto pr-0.5">
                  {/* Turn-Based Encounter Panel */}
                  {activeBattle && (() => {
                    const fxClass =
                      battleFx === 'playerHit'
                        ? 'anim-hit-shake anim-flash-red'
                        : battleFx === 'crit'
                          ? 'anim-hit-shake anim-flash-gold'
                          : battleFx === 'heal'
                            ? 'anim-flash-emerald'
                            : battleFx === 'enemyHit'
                              ? 'anim-hit-shake'
                              : '';
                    const enemyDisplayName = lang === 'en' ? (MONSTER_EN[activeBattle.name] || activeBattle.name) : activeBattle.name;
                    const battlePillIds = ['herb', 'herb_adv', 'herb_spirit', 'pill_spirit', 'pill_qi', 'pill_soul', 'pill_life'];
                    const availableBattlePills = battlePillIds
                      .map(pid => ({ def: ITEMS.find(x => x.id === pid), qty: countItem(pid) }))
                      .filter(x => x.def && x.qty > 0) as { def: Item; qty: number }[];
                    return (
                      <div className={`p-3.5 lg:p-5 border border-rose-400/45 bg-gradient-to-b from-rose-950/25 to-[#0a0a14] rounded-2xl space-y-3.5 transition-shadow ${fxClass}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Sword size={15} className="text-[#a63a2a]" />
                            <span className="text-sm font-bold text-[#7d261a]">
                              {activeBattle.isTower
                                ? tr(lang, `妖塔第 ${activeBattle.towerFloor || 1} 层 · `, `Tower F${activeBattle.towerFloor || 1} · `)
                                : activeBattle.isBoss
                                ? tr(lang, '首领鏖战 · ', 'BOSS · ')
                                : tr(lang, '秘境交战 · ', 'Battle · ')}
                              {enemyDisplayName}
                            </span>
                            <span className="text-xs font-sans text-[#574d3f] tabular-nums">
                              {tr(lang, `第 ${activeBattle.round} 回合`, `Round ${activeBattle.round}`)}
                            </span>
                            {activeBattle.shieldTurns > 0 && (
                              <span className="text-[11px] font-sans text-[#1f5c6b]">
                                · {tr(lang, `金钟盾 ${activeBattle.shieldTurns} 回合`, `Shield ${activeBattle.shieldTurns}t`)}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 font-sans">
                            <button
                              type="button"
                              onClick={() => setAutoBattle(prev => !prev)}
                              className={`h-7 px-3 rounded-lg border text-xs cursor-pointer transition-colors flex items-center gap-1 ${
                                autoBattle
                                  ? 'border-amber-400/60 bg-[#8f6b2e]/16 text-[#6e4f19]'
                                  : 'border-[#c7b79c] text-[#574d3f] hover:text-[#26211b] hover:border-amber-400/35'
                              }`}
                            >
                              <RefreshCw size={11} className={autoBattle ? 'animate-spin' : ''} />
                              <span>{autoBattle ? tr(lang, '自动中', 'Auto ON') : tr(lang, '自动', 'Auto')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={fleeBattle}
                              className="h-7 px-3 rounded-lg border border-[#c7b79c] hover:border-rose-400/40 text-xs text-[#574d3f] hover:text-[#942f21] cursor-pointer"
                            >
                              {tr(lang, '遁逃', 'Flee')}
                            </button>
                          </div>
                        </div>

                        {/* HP / SP Bars */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-sans">
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs tabular-nums">
                              <span className="text-[#24614f]">{tr(lang, '本尊气血 / 灵力', 'You · HP / SP')}</span>
                              <span className="text-[#383128]">{S.hp}/{maxHp} · {S.sp}/{maxSp}</span>
                            </div>
                            <div className="h-2 rounded-full bg-[#e3d9c7] overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-200" style={{ width: `${playerHpPct}%` }} />
                            </div>
                            <div className="h-1.5 rounded-full bg-[#e3d9c7] overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-sky-500 to-indigo-400 transition-all duration-200" style={{ width: `${playerSpPct}%` }} />
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs tabular-nums">
                              <span className="text-[#942f21]">{enemyDisplayName}</span>
                              <span className="text-[#383128]">{activeBattle.hp}/{activeBattle.maxHp}</span>
                            </div>
                            <div className="h-2.5 rounded-full bg-[#e3d9c7] overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-rose-600 to-orange-400 transition-all duration-200"
                                style={{ width: `${Math.max(0, Math.min(100, (activeBattle.hp / Math.max(1, activeBattle.maxHp)) * 100))}%` }}
                              />
                            </div>
                            <div className="text-[11px] text-[#6b5f4f] tabular-nums">
                              {tr(lang, `攻 ${activeBattle.atk} · 防 ${activeBattle.def} · 奖励 ${activeBattle.stoneReward}石 / ${activeBattle.cultReward}修为`, `ATK ${activeBattle.atk} · DEF ${activeBattle.def} · ${activeBattle.stoneReward}S / ${activeBattle.cultReward} Cult`)}
                            </div>
                          </div>
                        </div>

                        {/* Combat Action Grid (Basic Attack + 8 Skills) */}
                        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-1.5 font-sans">
                          <button
                            type="button"
                            onClick={() => performBattleAction('basic')}
                            className="p-2 rounded-xl border border-[#c1b094] bg-[#ebe2d2] hover:bg-white/[0.09] text-left transition-colors cursor-pointer"
                          >
                            <div className="text-xs font-semibold text-[#1f1c17]">{tr(lang, '普攻', 'Strike')}</div>
                            <div className="text-[10px] text-[#20596c] mt-0.5">+8 SP</div>
                          </button>
                          {SKILLS.map(sk => {
                            const unlocked = S.realm >= sk.minRealm || S.skills.includes(sk.id);
                            const cost = Math.max(1, Math.floor(sk.spCost * spCostMult));
                            const canCast = unlocked && S.sp >= cost;
                            const lv = S.skillLv?.[sk.id] || 1;
                            const skName = lang === 'en' ? (SKILL_EN[sk.id]?.name || sk.name) : sk.name;
                            return (
                              <button
                                key={sk.id}
                                type="button"
                                disabled={!canCast}
                                onClick={() => performBattleAction(sk.id)}
                                className={`p-2 rounded-xl border text-left transition-colors ${
                                  canCast
                                    ? 'border-[#a63a2a]/45 bg-purple-500/12 hover:bg-purple-500/22 cursor-pointer'
                                    : unlocked
                                      ? 'border-[#d8ccb7] bg-[#f3ece0]/75 opacity-50 cursor-not-allowed'
                                      : 'border-dashed border-[#ded3bf] opacity-35 cursor-not-allowed'
                                }`}
                                title={lang === 'en' ? (SKILL_EN[sk.id]?.desc || sk.desc) : sk.desc}
                              >
                                <div className="text-[11px] font-semibold text-[#1f1c17] truncate">
                                  {skName}{unlocked ? ` · ${lv}` : ''}
                                </div>
                                <div className="text-[10px] text-[#574d3f] mt-0.5 tabular-nums truncate">
                                  {unlocked ? `${cost} SP` : realmLabel(lang, sk.minRealm, REALMS[sk.minRealm].name)}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Mid-Battle Healing & Spirit Pills */}
                        {availableBattlePills.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1 font-sans">
                            <span className="text-[11px] text-[#6b5f4f] mr-1">{tr(lang, '丹药:', 'Pills:')}</span>
                            {availableBattlePills.map(({ def, qty }) => {
                              const isHeal = def.effect === 'heal';
                              const isFull = def.effect === 'fullHeal';
                              return (
                                <button
                                  key={def.id}
                                  type="button"
                                  onClick={() => useBattlePill(def.id)}
                                  className={`h-7 px-2.5 rounded-lg border text-[11px] cursor-pointer transition-colors tabular-nums ${
                                    isFull
                                      ? 'border-amber-400/45 bg-[#8f6b2e]/10 text-[#6e4f19] hover:bg-[#8f6b2e]/16'
                                      : isHeal
                                        ? 'border-emerald-400/40 bg-[#2e6f5e]/10 text-[#1e5444] hover:bg-[#2e6f5e]/16'
                                        : 'border-sky-400/40 bg-sky-500/10 text-[#1d4c5c] hover:bg-sky-500/20'
                                  }`}
                                  title={itemDesc(lang, def.id, def.desc)}
                                >
                                  {itemName(lang, def.id, def.name)} ×{qty}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Battle Feed */}
                        <div className="p-2.5 rounded-xl bg-black/35 border border-[#ded3bf] space-y-1 text-xs font-sans max-h-24 overflow-y-auto">
                          {activeBattle.battleLog.map((entry, idx) => (
                            <div
                              key={idx}
                              className={
                                entry.tone === 'player'
                                  ? 'text-[#6e4f19]'
                                  : entry.tone === 'enemy'
                                    ? 'text-[#942f21]'
                                    : entry.tone === 'heal'
                                      ? 'text-[#24614f]'
                                      : entry.tone === 'gold'
                                        ? 'text-[#806019] font-medium'
                                        : 'text-[#574d3f]'
                              }
                            >
                              {entry.text}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Adventure Sub-tabs: Secret Zones | Endless Demon Tower */}
                  <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#efe7d8] border border-[#d8ccb7] font-sans w-fit">
                    <button
                      type="button"
                      onClick={() => setAdventureSubTab('zones')}
                      className={`h-8 px-4 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        adventureSubTab === 'zones'
                          ? 'bg-[#8f6b2e]/16 text-[#6e4f19] border border-amber-400/35'
                          : 'text-[#574d3f] hover:text-[#26211b] border border-transparent'
                      }`}
                    >
                      {tr(lang, '秘境探索', 'Secret Zones')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdventureSubTab('tower')}
                      className={`h-8 px-4 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                        adventureSubTab === 'tower'
                          ? 'bg-[#a63a2a]/16 text-[#7d261a] border border-rose-400/35'
                          : 'text-[#574d3f] hover:text-[#26211b] border border-transparent'
                      }`}
                    >
                      <Flame size={12} />
                      <span>{tr(lang, '无尽妖塔', 'Demon Tower')}</span>
                      <span className="text-[10px] opacity-80 tabular-nums">F{S.towerFloor || 1}</span>
                    </button>
                  </div>

                  {adventureSubTab === 'tower' && (
                    <TowerPanel
                      lang={lang}
                      state={S}
                      onChallenge={startTowerBattle}
                      hasActiveBattle={Boolean(activeBattle)}
                    />
                  )}

                  {/* Active Zone Banner */}
                  {adventureSubTab === 'zones' && S.curZone !== -1 && !activeBattle && (
                    <div className="p-3.5 lg:p-5 border border-amber-400/40 bg-amber-500/[0.04] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 lg:gap-4">
                      <div>
                        <div className="text-sm font-bold text-[#7f5b1d]">
                          {tr(lang, '正在探索 · ', 'Exploring · ')}
                          {lang === 'en' ? (ZONE_EN[S.curZone]?.name || ZONES[S.curZone].name) : ZONES[S.curZone].name}
                        </div>
                        <div className="text-xs text-[#574d3f] font-sans mt-0.5 lg:mt-1 tabular-nums">
                          {tr(
                            lang,
                            `第 ${S.zoneFloor + 1} / ${ZONES[S.curZone].floors} 层 · 每次消耗 15 神识体力`,
                            `Floor ${S.zoneFloor + 1} / ${ZONES[S.curZone].floors} · Costs 15 Energy`
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 font-sans shrink-0">
                        <button
                          type="button"
                          onClick={() => setAutoBattle(prev => !prev)}
                          className={`h-9 lg:h-10 px-3 rounded-xl border text-xs cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                            autoBattle
                              ? 'border-amber-400/60 bg-[#8f6b2e]/16 text-[#6e4f19]'
                              : 'border-[#c7b79c] text-[#383128] hover:border-amber-400/40'
                          }`}
                        >
                          <RefreshCw size={12} className={autoBattle ? 'animate-spin' : ''} />
                          <span>{autoBattle ? tr(lang, '自动连刷中', 'Auto ON') : tr(lang, '自动连刷', 'Auto')}</span>
                        </button>
                        <button
                          onClick={cmdAdventure}
                          className="h-9 lg:h-10 px-4 lg:px-5 rounded-xl border border-amber-400/60 bg-[#8f6b2e]/14 hover:bg-amber-500/25 text-[#6e4f19] text-xs lg:text-[13px] font-semibold cursor-pointer whitespace-nowrap"
                        >
                          {tr(lang, '深入探索', 'Explore')}
                        </button>
                        <button
                          onClick={() => {
                            playSound('click', isMuted);
                            setAutoBattle(false);
                            setS(prev => ({ ...prev, curZone: -1, zoneFloor: 0 }));
                            addLog(tr(lang, '撤回法旨，返回本源仙洞。', 'Left the zone and returned to your cave.'), 'system');
                          }}
                          className="h-9 lg:h-10 px-3.5 lg:px-4 rounded-xl border border-[#cfc0a7] hover:border-rose-400/40 text-[#574d3f] hover:text-[#942f21] text-xs lg:text-[13px] cursor-pointer whitespace-nowrap"
                        >
                          {tr(lang, '撤离', 'Leave')}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Zone Cards */}
                  {adventureSubTab === 'zones' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-3.5">
                    {ZONES.map((z, idx) => {
                      const unlocked = S.realm >= z.minRealm;
                      const active = S.curZone === idx;
                      const zEn = ZONE_EN[idx];
                      return (
                        <button
                          key={z.name}
                          disabled={!unlocked || Boolean(activeBattle)}
                          onClick={() => {
                            if (!unlocked || activeBattle) return;
                            playSound('click', isMuted);
                            setS(prev => ({ ...prev, curZone: idx, zoneFloor: 0 }));
                            addLog(tr(lang, `跨入古秘境【${z.name}】！`, `Entered [${zEn?.name || z.name}]!`), 'info');
                          }}
                          className={`p-3.5 lg:p-4 border rounded-2xl text-left flex items-center justify-between gap-3 transition-colors ${
                            unlocked
                              ? active
                                ? 'border-amber-400/50 bg-[#8f6b2e]/[0.08] text-[#6e4f19] cursor-pointer'
                                : 'border-[#d3c5ad] bg-[#fbf8f1] hover:border-[#b4a182] text-[#26211b] cursor-pointer'
                              : 'border-dashed border-[#ded3bf] opacity-40 text-[#6b5f4f] cursor-not-allowed'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold">{lang === 'en' && zEn ? zEn.name : z.name}</p>
                            <p className="text-xs text-[#6b5f4f] font-sans mt-0.5 truncate">{lang === 'en' && zEn ? zEn.desc : z.desc}</p>
                          </div>
                          <span className="text-xs font-sans shrink-0 tabular-nums">
                            {unlocked ? (active ? tr(lang, '探索中', 'Active') : `${z.floors}${tr(lang, '层 · 进入', 'F · Enter')}`) : `${tr(lang, '需 ', 'Req ')}${realmLabel(lang, z.minRealm, REALMS[z.minRealm].name)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  )}

                  {/* Combat Skills Codex & Upgrades */}
                  <div className="p-3.5 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs lg:text-[13px] font-bold text-[#a63a2a] flex items-center gap-1.5 tracking-wider">
                        <Zap size={13} className="text-[#a63a2a]" />
                        <span>{tr(lang, '斗法功法 · 升级研习', 'Combat Skills')}</span>
                      </h4>
                      <span className="text-[11px] font-sans text-[#6b5f4f] tabular-nums">
                        {tr(lang, '灵石', 'Stones')}: {S.stones}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 font-sans">
                      {SKILLS.map(sk => {
                        const unlocked = S.realm >= sk.minRealm || S.skills.includes(sk.id);
                        const lv = S.skillLv?.[sk.id] || 1;
                        const upCost = lv * (220 + sk.minRealm * 70);
                        const skEn = SKILL_EN[sk.id];
                        return (
                          <div
                            key={sk.id}
                            className={`p-2.5 rounded-xl border flex flex-col justify-between gap-2 ${
                              unlocked ? 'border-[#d3c5ad] bg-[#f3ece0]/75' : 'border-dashed border-[#ded3bf] opacity-45'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-semibold text-[#26211b] truncate">
                                  {lang === 'en' && skEn ? skEn.name : sk.name}
                                </span>
                                <span className="text-[10px] text-[#583b73] shrink-0 tabular-nums">
                                  {unlocked ? `Lv.${lv}` : tr(lang, '未悟', 'Lock')}
                                </span>
                              </div>
                              <p className="text-[10px] text-[#6b5f4f] mt-0.5 truncate">
                                {lang === 'en' && skEn ? skEn.desc : sk.desc} · {sk.spCost} SP
                              </p>
                            </div>
                            {unlocked ? (
                              <button
                                type="button"
                                disabled={lv >= sk.maxLevel || S.stones < upCost}
                                onClick={() => upgradeSkill(sk.id)}
                                className={`h-7 rounded-lg text-[10px] border transition-colors cursor-pointer tabular-nums ${
                                  lv >= sk.maxLevel
                                    ? 'border-emerald-400/25 text-[#24614f]/75 cursor-default'
                                    : S.stones >= upCost
                                      ? 'border-[#a63a2a]/45 bg-purple-500/12 text-[#4a3261] hover:bg-purple-500/22'
                                      : 'border-[#d8ccb7] text-[#6b5f4f] cursor-not-allowed'
                                }`}
                              >
                                {lv >= sk.maxLevel ? tr(lang, '已圆满', 'MAX') : `${tr(lang, '参悟', 'Up')} (${upCost})`}
                              </button>
                            ) : (
                              <span className="text-[10px] text-[#7d705e] text-center py-1">
                                {tr(lang, `需 ${REALMS[sk.minRealm].name}`, `Req ${REALMS[sk.minRealm].name}`)}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* 5. DAO HEART VIEW */}
            {activeTab === 'dao' && (() => {
              const spiritPageSize = 4;
              const totalSpiritPages = Math.max(1, Math.ceil(S.spiritItems.length / spiritPageSize));
              const safeSpiritPage = Math.min(spiritPage, totalSpiritPages - 1);
              return (
                <div className="max-w-5xl w-full mx-auto space-y-3.5 lg:space-y-6">
                  {/* Mobile Sub-Screen Selector */}
                  <div className="lg:hidden grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#ebe2d2] border border-[#d8ccb7] font-sans">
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
                            ? 'bg-pink-500/20 text-[#70293d]'
                            : 'text-[#574d3f] hover:text-[#26211b]'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>

                  {/* Dao Heart Section */}
                  <div className={`${daoMobileSub === 'heart' ? 'block' : 'hidden'} lg:block space-y-3 lg:space-y-4`}>
                    <div className="p-3.5 lg:p-5 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-wrap justify-between items-center gap-2.5 lg:gap-3">
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-[#853149] tracking-wider">{tr(lang, '道心凝练', 'Dao Heart')}</h4>
                        <p className="text-xs text-[#574d3f] font-sans mt-0.5 lg:mt-1 tabular-nums">
                          {tr(lang, `悟道感悟 ${S.daoComprehend} · 当前道心：`, `Insights ${S.daoComprehend} · Heart: `)}
                          {S.daoHeart ? (lang === 'en' ? (DAO_HEART_EN[S.daoHeart]?.name || DAO_HEART.find(x => x.id === S.daoHeart)?.name) : DAO_HEART.find(x => x.id === S.daoHeart)?.name) : tr(lang, '未定心', 'Unset')}
                        </p>
                      </div>
                      {!S.daoHeart && (
                        <button
                          onClick={cmdDaoMeditate}
                          className="h-8 lg:h-9 px-3.5 lg:px-4 rounded-xl border border-pink-400/35 bg-pink-500/10 hover:bg-pink-500/20 text-[#70293d] text-xs lg:text-[13px] font-sans cursor-pointer whitespace-nowrap"
                        >
                          {tr(lang, '静坐悟道', 'Comprehend')}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 lg:gap-3">
                      {DAO_HEART.map(dh => {
                        const active = S.daoHeart === dh.id;
                        const dhEn = DAO_HEART_EN[dh.id];
                        return (
                          <button
                            key={dh.id}
                            disabled={Boolean(S.daoHeart)}
                            onClick={() => { if (!S.daoHeart) lockDaoHeart(dh.id); }}
                            className={`p-3 lg:p-4 border rounded-2xl text-left transition-colors ${
                              active
                                ? 'border-amber-400/60 bg-[#8f6b2e]/10 text-[#6e4f19]'
                                : S.daoHeart
                                  ? 'border-[#e3d9c7] opacity-40 text-[#6b5f4f] cursor-not-allowed'
                                  : 'border-[#d3c5ad] bg-[#fbf8f1] hover:border-pink-400/40 text-[#26211b] cursor-pointer'
                            }`}
                          >
                            <div className="flex justify-between items-center gap-1">
                              <span className="text-[13px] lg:text-sm font-bold truncate">{lang === 'en' && dhEn ? dhEn.name : dh.name}</span>
                              {active && <span className="text-[11px] lg:text-xs text-[#7f5b1d] font-sans shrink-0">{tr(lang, '已定', 'Set')}</span>}
                            </div>
                            <p className="text-[11px] lg:text-xs text-[#6b5f4f] font-sans mt-1 lg:mt-1.5 leading-snug lg:leading-relaxed line-clamp-2 lg:line-clamp-none">{lang === 'en' && dhEn ? dhEn.desc : dh.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Spirit Items Section */}
                  <div className={`${daoMobileSub === 'spirit' ? 'block' : 'hidden'} lg:block lg:pt-4 lg:border-t lg:border-[#d8ccb7] space-y-3 lg:space-y-3.5`}>
                    <div className="flex justify-between items-center gap-2">
                      <h4 className="text-sm font-semibold text-[#24614f] tracking-wider">{tr(lang, '天地灵宝', 'Spirit Treasures')}</h4>
                      <button
                        onClick={harvestSpiritDew}
                        className="h-9 px-3.5 lg:px-4 rounded-xl border border-emerald-400/35 bg-[#2e6f5e]/10 hover:bg-[#2e6f5e]/16 text-[#1e5444] text-xs lg:text-[13px] font-sans cursor-pointer whitespace-nowrap"
                      >
                        {tr(lang, '十里寻露 (15 体力)', 'Gather Dew (15 E)')}
                      </button>
                    </div>

                    {S.spiritItems.length === 0 ? (
                      <div className="py-5 px-5 rounded-2xl border border-dashed border-[#cfc0a7] text-center text-[13px] text-[#6b5f4f] font-sans">
                        {tr(lang, '暂无天材地宝，点击“十里寻露”外出搜寻。', 'No spirit treasures yet. Click Gather Dew to search.')}
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3">
                          {S.spiritItems.map((si, idx) => {
                            const itemDef = SPIRIT_ITEMS.find(x => x.id === si.id);
                            if (!itemDef) return null;
                            const siEn = SPIRIT_ITEM_EN[si.id];
                            const inMobileSpiritPage = idx >= safeSpiritPage * spiritPageSize && idx < (safeSpiritPage + 1) * spiritPageSize;
                            return (
                              <div key={idx} className={`${inMobileSpiritPage ? 'flex' : 'hidden lg:flex'} p-3.5 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] justify-between items-center gap-3`}>
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-[#26211b] truncate">{lang === 'en' && siEn ? siEn.name : itemDef.name} ×{si.qty}</p>
                                  <p className="text-xs text-[#6b5f4f] font-sans truncate mt-0.5">{lang === 'en' && siEn ? siEn.desc : itemDef.desc}</p>
                                </div>
                                <button
                                  onClick={() => refineSpiritItem(si.id, idx)}
                                  className="h-9 px-3.5 rounded-xl border border-emerald-400/30 text-[#24614f] hover:bg-[#2e6f5e]/10 text-xs lg:text-[13px] font-sans shrink-0 cursor-pointer whitespace-nowrap"
                                >
                                  {tr(lang, '炼化', 'Refine')}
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
                              className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                            >
                              <ChevronLeft size={14} />
                              <span>上一页</span>
                            </button>
                            <span className="text-[#6b5f4f] tabular-nums">{safeSpiritPage + 1} / {totalSpiritPages}</span>
                            <button
                              type="button"
                              disabled={safeSpiritPage >= totalSpiritPages - 1}
                              onClick={() => setSpiritPage(p => Math.min(totalSpiritPages - 1, p + 1))}
                              className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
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
              const claimed = S.claimedAchievements || [];
              const isAchDone = (id: string) => {
                if (S.achieved.includes(id)) return true;
                if (id === 'first_break' && S.realm >= 1) return true;
                if (id === 'foundation' && S.realm >= 6) return true;
                if (id === 'golden' && S.realm >= 10) return true;
                if (id === 'battle_10' && S.battleWins >= 10) return true;
                if (id === 'battle_50' && S.battleWins >= 50) return true;
                if (id === 'rich' && S.stones >= 3000) return true;
                if (id === 'sect_join' && S.sect !== null) return true;
                if (id === 'sect_rank' && S.sectRank >= 2) return true;
                if (id === 'alchemy_10' && S.totalAlchemy >= 10) return true;
                if (id === 'alchemy_50' && S.totalAlchemy >= 50) return true;
                if (id === 'artifact_5' && (S.totalForged || 0) >= 5) return true;
                if (id === 'artifact_20' && (S.totalForged || 0) >= 20) return true;
                if (id === 'zone_master' && S.zonesCleared >= 4) return true;
                if (id === 'explorer' && S.zonesCleared >= 1) return true;
                if (id === 'dao_init' && S.daoComprehend >= 3) return true;
                if (id === 'seclude_10' && S.totalSeclude >= 10) return true;
                if (id === 'legendary' && S.realm >= 16) return true;
                if (id === 'immortal' && S.realm >= 21) return true;
                return false;
              };
              const claimable = ACHIEVEMENTS.filter(a => isAchDone(a.id) && !claimed.includes(a.id)).map(a => ({
                id: a.id,
                reward: a.reward,
              }));
              const claimableTotal = claimable.reduce((s, x) => s + x.reward, 0);

              return (
                <div className="max-w-5xl w-full mx-auto space-y-3 lg:space-y-4">
                  <div className="p-3 lg:p-4 border border-[#d3c5ad] rounded-2xl bg-[#fbf8f1] flex flex-wrap items-center justify-between gap-2 font-sans">
                    <div className="text-xs text-[#574d3f] tabular-nums">
                      {tr(lang, `已达成 ${ACHIEVEMENTS.filter(a => isAchDone(a.id)).length}/${ACHIEVEMENTS.length} · 已领取 ${claimed.length}`, `Unlocked ${ACHIEVEMENTS.filter(a => isAchDone(a.id)).length}/${ACHIEVEMENTS.length} · Claimed ${claimed.length}`)}
                    </div>
                    <button
                      type="button"
                      disabled={claimable.length === 0}
                      onClick={() => claimAllAchievements(claimable)}
                      className={`h-8 px-3.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors tabular-nums ${
                        claimable.length > 0
                          ? 'border-amber-400/55 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-amber-500/25'
                          : 'border-[#d8ccb7] text-[#7d705e] cursor-not-allowed'
                      }`}
                    >
                      {claimable.length > 0
                        ? tr(lang, `一键领取 (${claimable.length}项 · +${claimableTotal})`, `Claim All (${claimable.length} · +${claimableTotal})`)
                        : tr(lang, '暂无可领奖励', 'Nothing to claim')}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 lg:gap-3">
                    {ACHIEVEMENTS.map((ach, idx) => {
                      const done = isAchDone(ach.id);
                      const isClaimed = claimed.includes(ach.id);
                      const inMobilePage = idx >= safeAchievePage * achievePageSize && idx < (safeAchievePage + 1) * achievePageSize;
                      const achEn = ACHIEVEMENT_EN[ach.id];

                      return (
                        <div key={ach.id} className={`${inMobilePage ? 'flex' : 'hidden lg:flex'} p-3 lg:p-4 border rounded-2xl items-center justify-between gap-3 ${
                          done
                            ? isClaimed
                              ? 'border-emerald-400/25 bg-emerald-500/[0.03] text-[#26211b]'
                              : 'border-amber-400/45 bg-[#8f6b2e]/[0.08] text-[#5e4315]'
                            : 'border-[#ded3bf] opacity-45 text-[#6b5f4f]'
                        }`}>
                          <div className="flex items-center gap-3 lg:gap-3.5 min-w-0">
                            <span className="text-lg lg:text-xl shrink-0">{ach.icon}</span>
                            <div className="min-w-0">
                              <p className="text-[13px] lg:text-sm font-bold truncate">{lang === 'en' && achEn ? achEn.name : ach.name}</p>
                              <p className="text-[11px] lg:text-xs font-sans mt-0.5 truncate">{lang === 'en' && achEn ? achEn.desc : ach.desc}</p>
                            </div>
                          </div>
                          {done ? (
                            isClaimed ? (
                              <span className="text-[11px] text-[#24614f]/80 font-sans shrink-0 tabular-nums">
                                {tr(lang, '已领取', 'Claimed')}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => claimAchievement(ach.id, ach.reward)}
                                className="h-7 px-3 rounded-lg border border-amber-400/55 bg-[#8f6b2e]/16 hover:bg-amber-500/30 text-[#6e4f19] text-xs font-sans font-medium shrink-0 cursor-pointer tabular-nums"
                              >
                                {tr(lang, `领取 +${ach.reward}`, `Claim +${ach.reward}`)}
                              </button>
                            )
                          ) : (
                            <span className="text-[11px] font-sans shrink-0 tabular-nums text-[#6b5f4f]">
                              +{ach.reward}
                            </span>
                          )}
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
                        className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                      >
                        <ChevronLeft size={14} />
                        <span>{tr(lang, '上一页', 'Prev')}</span>
                      </button>
                      <span className="text-[#6b5f4f] tabular-nums">{safeAchievePage + 1} / {totalAchievePages}</span>
                      <button
                        type="button"
                        disabled={safeAchievePage >= totalAchievePages - 1}
                        onClick={() => setAchievePage(p => Math.min(totalAchievePages - 1, p + 1))}
                        className="h-8 px-3 rounded-lg border border-[#cfc0a7] bg-[#f3ece0]/75 text-[#383128] disabled:opacity-35 cursor-pointer flex items-center gap-1"
                      >
                        <span>{tr(lang, '下一页', 'Next')}</span>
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
                  <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#ebe2d2] border border-[#d8ccb7] font-sans">
                    <button
                      onClick={() => { playSound('click', isMuted); setCompanionSubTab('relations'); }}
                      className={`h-8 lg:h-9 px-3.5 lg:px-4 rounded-lg text-xs lg:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        companionSubTab === 'relations'
                          ? 'bg-[#a63a2a]/14 text-[#7d281c]'
                          : 'text-[#574d3f] hover:text-[#26211b]'
                      }`}
                    >
                      八荒仙友
                    </button>
                    <button
                      onClick={() => { playSound('click', isMuted); setCompanionSubTab('pets'); }}
                      className={`h-8 lg:h-9 px-3.5 lg:px-4 rounded-lg text-xs lg:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                        companionSubTab === 'pets'
                          ? 'bg-[#4a3560]/14 text-[#4a3261]'
                          : 'text-[#574d3f] hover:text-[#26211b]'
                      }`}
                    >
                      <Feather size={14} />
                      <span>{tr(lang, '御兽灵宠', 'Spirit Pets')}</span>
                    </button>
                  </div>

                  {companionSubTab === 'relations' ? (
                    <div className="space-y-3 lg:space-y-3.5">
                      {/* Mobile Companion Selector Strip */}
                      <div className="lg:hidden grid grid-cols-4 gap-1.5 font-sans">
                        {relList.map((comp, idx) => {
                          const selected = idx === safeCompIdx;
                          const isAcc = S.activeCompanion === comp.id;
                          const rEn = RELATION_EN[comp.id];
                          return (
                            <button
                              key={comp.id}
                              type="button"
                              onClick={() => { playSound('click', isMuted); setCompanionMobileIdx(idx); }}
                              className={`h-9 px-1.5 rounded-xl border text-xs font-medium truncate cursor-pointer flex items-center justify-center gap-1 ${
                                selected
                                  ? 'border-[#a63a2a]/60 bg-[#a63a2a]/12 text-[#7d281c]'
                                  : isAcc
                                    ? 'border-amber-400/35 bg-[#8f6b2e]/[0.07] text-[#6e4f19]'
                                    : 'border-[#d3c5ad] bg-[#f3ece0]/75 text-[#574d3f]'
                              }`}
                            >
                              <span>{comp.avatar}</span>
                              <span className="truncate">{lang === 'en' && rEn ? rEn.name.split(' ')[0] : comp.name.slice(0, 3)}</span>
                            </button>
                          );
                        })}
                      </div>

                      {relList.map((comp, idx) => {
                        const isAccompanying = S.activeCompanion === comp.id;
                        const visibleOnMobile = idx === safeCompIdx;
                        const rEn = RELATION_EN[comp.id];
                        return (
                          <div key={comp.id} className={`${visibleOnMobile ? 'flex' : 'hidden lg:flex'} p-4 lg:p-5 border rounded-2xl flex-col md:flex-row gap-3.5 lg:gap-4 justify-between ${
                            isAccompanying
                              ? 'border-amber-400/45 bg-amber-500/[0.04]'
                              : 'border-[#d3c5ad] bg-[#fbf8f1]'
                          }`}>
                            <div className="flex gap-3.5 lg:gap-4 items-start flex-1 min-w-0">
                              <div className={`w-12 h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center text-xl lg:text-2xl border shrink-0 ${
                                isAccompanying ? 'bg-[#8f6b2e]/14 border-amber-400/60' : 'bg-[#efe7d8] border-[#cfc0a7]'
                              }`}>
                                {comp.avatar}
                              </div>
                              <div className="space-y-1.5 lg:space-y-2 flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="text-sm font-bold text-[#1f1c17]">{lang === 'en' && rEn ? rEn.name : comp.name}</h4>
                                  <span className="text-xs text-[#6b5f4f] font-sans">
                                    · {lang === 'en' && rEn ? `${rEn.type} · Likes ${rEn.likes}` : `${comp.type} · 偏好 ${comp.likes}`}
                                  </span>
                                </div>
                                <p className="text-xs text-[#574d3f] font-sans leading-relaxed line-clamp-2 lg:line-clamp-none">{lang === 'en' && COMPANION_DESC_EN[comp.id] ? COMPANION_DESC_EN[comp.id].desc : comp.desc}</p>
                                <div className="text-xs text-[#a63a2a] font-sans">{tr(lang, '羁绊：', 'Bond: ')}{lang === 'en' && COMPANION_DESC_EN[comp.id] ? COMPANION_DESC_EN[comp.id].bonusDesc : comp.bonusDesc}</div>
                                <div className="flex items-center gap-2.5 pt-0.5 lg:pt-1 max-w-sm font-sans">
                                  <div className="flex-1 h-2 bg-[#e7dece] rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-[#a63a2a] rounded-full transition-all duration-300"
                                      style={{ width: `${Math.min(100, (comp.favor / 120) * 100)}%` }}
                                    />
                                  </div>
                                  <span className="text-xs text-[#574d3f] tabular-nums">{comp.favor}/120</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col gap-2 lg:gap-2.5 shrink-0 md:w-48 font-sans">
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => chatWithCompanion(comp.id)}
                                  className="h-9 px-3 rounded-xl border border-[#cfc0a7] hover:border-[#a63a2a]/45 text-[#26211b] text-[13px] cursor-pointer whitespace-nowrap"
                                >
                                  论道
                                </button>
                                <button
                                  onClick={() => toggleCompanion(comp.id)}
                                  className={`h-9 px-3 rounded-xl border text-[13px] cursor-pointer whitespace-nowrap ${
                                    isAccompanying
                                      ? 'border-amber-400/50 text-[#6e4f19] bg-[#8f6b2e]/10'
                                      : 'border-[#cfc0a7] hover:border-amber-400/40 text-[#26211b]'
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
                                        className="px-2 py-1 border border-[#d3c5ad] hover:border-[#a63a2a]/60 rounded-lg text-[11px] text-[#383128] cursor-pointer whitespace-nowrap"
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
                      <div className="p-3 lg:p-5 border border-[#d3c5ad] bg-[#fbf8f1] rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 lg:gap-3">
                        <div className="flex items-center gap-3 lg:gap-3.5">
                          <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center text-xl lg:text-2xl border shrink-0 ${
                            activePetType ? 'bg-[#4a3560]/12 border-purple-400/60' : 'bg-[#efe7d8] border-[#cfc0a7] text-[#6b5f4f]'
                          }`}>
                            {activePetType ? activePetType.icon : '☁️'}
                          </div>
                          <div>
                            <div className="text-[13px] lg:text-sm font-bold text-[#4a3261]">
                              {activePetType
                                ? tr(lang, `出战灵宠 · ${activePetType.name}`, `Active Pet · ${PET_EN[activePetType.id]?.name || activePetType.name}`)
                                : tr(lang, '未派遣出战灵宠', 'No active spirit pet')}
                            </div>
                            <div className="text-[11px] lg:text-xs text-[#574d3f] font-sans mt-0.5 lg:mt-1 truncate">
                              {activePetType
                                ? (lang === 'en' ? (PET_EN[activePetType.id]?.desc || activePetType.desc) : activePetType.desc)
                                : tr(lang, '契约并出战灵宠后可获得属性增益', 'Summon and deploy a spirit pet for passive bonuses.')}
                            </div>
                          </div>
                        </div>
                        <div className="text-[11px] lg:text-xs text-[#574d3f] font-sans tabular-nums shrink-0">
                          {tr(lang, `灵兽丹 ×${countItem('pet_food')} · 天灵丹 ×${countItem('pet_food_adv')} · 神兽仙粮 ×${countItem('pet_food_myth')}`, `Beast ×${countItem('pet_food')} · Sky ×${countItem('pet_food_adv')} · Myth ×${countItem('pet_food_myth')}`)}
                        </div>
                      </div>

                      {/* Mobile 6-Pet Selector Grid */}
                      <div className="lg:hidden grid grid-cols-3 gap-1.5 font-sans">
                        {PET_TYPES.map((pt, idx) => {
                          const evoDef = PET_EVOLUTIONS.find(e => e.id === pt.id);
                          const ownedEvo = evoDef ? S.pets?.find(p => p.id === evoDef.next) : undefined;
                          const displayId = ownedEvo ? evoDef!.next : pt.id;
                          const displayMeta = resolvePetMeta(displayId) || pt;
                          const selected = idx === safePetIdx;
                          const isActive = S.activePet === displayId;
                          return (
                            <button
                              key={pt.id}
                              type="button"
                              onClick={() => { playSound('click', isMuted); setPetMobileIdx(idx); }}
                              className={`h-9 px-2 rounded-xl border text-xs font-medium truncate cursor-pointer flex items-center justify-center gap-1 ${
                                selected
                                  ? 'border-purple-400/60 bg-[#4a3560]/12 text-[#3e2954]'
                                  : isActive
                                    ? 'border-amber-400/40 bg-[#8f6b2e]/[0.07] text-[#6e4f19]'
                                    : 'border-[#d3c5ad] bg-[#f3ece0]/75 text-[#574d3f]'
                              }`}
                            >
                              <span>{displayMeta.icon}</span>
                              <span className="truncate">{lang === 'en' ? (PET_EN[displayId]?.name || displayMeta.name) : displayMeta.name}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Pet Cards Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {PET_TYPES.map((pt, idx) => {
                          const evoDef = PET_EVOLUTIONS.find(e => e.id === pt.id);
                          const ownedEvo = evoDef ? S.pets?.find(p => p.id === evoDef.next) : undefined;
                          const ownedBase = S.pets?.find(p => p.id === pt.id);
                          const owned = ownedEvo || ownedBase;
                          const displayId = ownedEvo ? evoDef!.next : pt.id;
                          const displayMeta = resolvePetMeta(displayId) || pt;
                          const isActive = S.activePet === displayId;
                          const totalPetFood = countItem('pet_food') + countItem('pet_food_adv') + countItem('pet_food_myth');
                          const hasFood = totalPetFood > 0;
                          const currentLv = owned ? owned.lv : 1;
                          const maxExp = currentLv * 60;
                          const lvMult = 1 + (currentLv - 1) * 0.12;
                          const currentBonusPercent = (displayMeta.val * lvMult * 100).toFixed(0);
                          const visibleOnMobile = idx === safePetIdx;
                          const canEvolve = Boolean(ownedBase && evoDef && ownedBase.lv >= evoDef.reqLv && S.stones >= evoDef.cost);
                          const bonusText =
                            displayMeta.bonus === 'atkPct'
                              ? tr(lang, `太初攻击 +${currentBonusPercent}%`, `ATK +${currentBonusPercent}%`)
                              : displayMeta.bonus === 'defPct'
                                ? tr(lang, `九玄防御 +${currentBonusPercent}%`, `DEF +${currentBonusPercent}%`)
                                : displayMeta.bonus === 'spRegen'
                                  ? tr(lang, `灵力恢复 +${currentBonusPercent}%`, `SP Regen +${currentBonusPercent}%`)
                                  : displayMeta.bonus === 'dodge'
                                    ? tr(lang, `闪避概率 +${currentBonusPercent}%`, `Dodge +${currentBonusPercent}%`)
                                    : displayMeta.bonus === 'fireDmgPet'
                                      ? tr(lang, `火元伤害 +${currentBonusPercent}%`, `Fire DMG +${currentBonusPercent}%`)
                                      : tr(lang, `全维属性 +${currentBonusPercent}%`, `All Stats +${currentBonusPercent}%`);

                          return (
                            <div
                              key={pt.id}
                              className={`${visibleOnMobile ? 'flex' : 'hidden lg:flex'} p-4 lg:p-5 border rounded-2xl flex-col justify-between gap-3 lg:gap-3.5 ${
                                isActive
                                  ? 'border-[#a63a2a]/55 bg-purple-500/[0.05]'
                                  : ownedEvo
                                    ? 'border-amber-400/35 bg-amber-500/[0.03]'
                                    : 'border-[#d3c5ad] bg-[#fbf8f1]'
                              }`}
                            >
                              <div className="flex items-center gap-3.5">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl border shrink-0 ${
                                  isActive ? 'bg-[#4a3560]/12 border-purple-400' : owned ? 'bg-[#efe7d8] border-white/15' : 'bg-[#f3ece0]/75 border-[#ded3bf] opacity-45 grayscale'
                                }`}>
                                  {displayMeta.icon}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-bold text-[#1f1c17]">
                                      {lang === 'en' ? (PET_EN[displayId]?.name || displayMeta.name) : displayMeta.name}
                                    </span>
                                    {ownedEvo && (
                                      <span className="text-[10px] text-[#7f5b1d] font-sans">
                                        {tr(lang, '✦ 进阶', '✦ Evolved')}
                                      </span>
                                    )}
                                    {owned && <span className="text-xs text-[#574d3f] font-sans tabular-nums">Lv.{owned.lv}</span>}
                                    {isActive && <span className="text-[11px] text-[#583b73] font-sans">· {tr(lang, '出战中', 'Active')}</span>}
                                  </div>
                                  <p className="text-xs text-[#574d3f] font-sans mt-1 truncate">{bonusText}</p>
                                </div>
                              </div>

                              {owned && (
                                <div className="space-y-1.5 font-sans">
                                  <div className="flex justify-between text-[11px] text-[#6b5f4f] tabular-nums">
                                    <span>{tr(lang, `修灵 ${owned.exp}/${maxExp}`, `EXP ${owned.exp}/${maxExp}`)}</span>
                                    <span>{tr(lang, `羁绊 ${owned.affinity || 10}`, `Bond ${owned.affinity || 10}`)}</span>
                                  </div>
                                  <div className="h-2 bg-[#e7dece] rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-[#a63a2a] rounded-full transition-all duration-300"
                                      style={{ width: `${Math.min(100, (owned.exp / maxExp) * 100)}%` }}
                                    />
                                  </div>
                                </div>
                              )}

                              <div className="flex flex-wrap items-center gap-2 font-sans">
                                {owned ? (
                                  <>
                                    <button
                                      onClick={() => feedSelectedPet(displayId)}
                                      disabled={!hasFood}
                                      className={`h-9 px-3.5 rounded-xl border text-[13px] flex-1 cursor-pointer whitespace-nowrap ${
                                        hasFood
                                          ? 'border-[#8f6b2e]/40 text-[#7d281c] hover:bg-[#4a3560]/10'
                                          : 'border-[#ded3bf] text-[#7d705e] cursor-not-allowed'
                                      }`}
                                    >
                                      {tr(lang, `喂丹 (${totalPetFood})`, `Feed (${totalPetFood})`)}
                                    </button>
                                    <button
                                      onClick={() => setCompanionActive(displayId)}
                                      className={`h-9 px-4 rounded-xl border text-[13px] cursor-pointer whitespace-nowrap ${
                                        isActive
                                          ? 'border-rose-400/40 text-[#942f21] bg-[#a63a2a]/10'
                                          : 'border-[#a63a2a]/40 text-[#1f1c17] hover:bg-[#a63a2a]/12'
                                      }`}
                                    >
                                      {isActive ? tr(lang, '召回', 'Recall') : tr(lang, '出战', 'Deploy')}
                                    </button>
                                    {ownedBase && evoDef && (
                                      <button
                                        type="button"
                                        onClick={() => evolvePet(pt.id)}
                                        disabled={!canEvolve}
                                        className={`h-8 w-full px-3 rounded-xl border text-xs cursor-pointer transition-colors tabular-nums ${
                                          canEvolve
                                            ? 'border-amber-400/55 bg-[#8f6b2e]/14 text-[#6e4f19] hover:bg-amber-500/25'
                                            : 'border-[#d8ccb7] text-[#6b5f4f] cursor-not-allowed'
                                        }`}
                                      >
                                        {tr(
                                          lang,
                                          `血脉进阶 → ${evoDef.name} (Lv.${evoDef.reqLv} · ${evoDef.cost}石)`,
                                          `Evolve → ${PET_EN[evoDef.next]?.name || evoDef.name} (Lv.${evoDef.reqLv} · ${evoDef.cost})`
                                        )}
                                      </button>
                                    )}
                                  </>
                                ) : (
                                  <button
                                    onClick={() => buyPetCompanion(pt)}
                                    className="h-9 px-4 rounded-xl border border-amber-400/35 bg-[#8f6b2e]/10 hover:bg-[#8f6b2e]/16 text-[#6e4f19] text-[13px] w-full cursor-pointer whitespace-nowrap tabular-nums"
                                  >
                                    {tr(lang, `契约召唤 · ${pt.price} 灵石`, `Summon · ${pt.price} Stones`)}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <PetExpeditionPanel
                        lang={lang}
                        state={S}
                        nowMs={nowMs}
                        onStartExpedition={handleStartExpedition}
                        onClaimExpedition={handleClaimExpedition}
                      />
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
        } flex-1 flex-col min-h-0 p-4 justify-between gap-3.5 bg-[#f4efe4] overflow-hidden`}>
          <div className="space-y-3.5">
            {/* Compact Resource Strip */}
            <div className="p-3.5 rounded-2xl border border-[#d3c5ad] bg-[#fbf8f1] grid grid-cols-3 gap-2 text-center font-sans">
              <div>
                <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '灵石储备', 'Stones')}</div>
                <div className="text-sm font-bold text-[#7f5b1d] tabular-nums mt-0.5">{S.stones}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '百草灵株', 'Herbs')}</div>
                <div className="text-sm font-bold text-[#24614f] tabular-nums mt-0.5">{countItem('herb')}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#6b5f4f]">{tr(lang, '乾坤收纳', 'Items')}</div>
                <div className="text-sm font-bold text-[#3e4873] tabular-nums mt-0.5">{totalInvQty}</div>
              </div>
            </div>

            {/* 2x2 Functional Entry Cards */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => { playSound('click', isMuted); setActiveModal('inventory'); }}
                className="p-4 min-h-[110px] rounded-2xl border border-indigo-400/30 bg-[#3f4668]/[0.08] active:scale-[0.98] text-left flex flex-col justify-between cursor-pointer transition-transform"
              >
                <div className="flex items-center justify-between">
                  <ShoppingBag size={20} className="text-[#3e4873]" />
                  <span className="text-xs font-sans text-[#343b5e]/80 tabular-nums">{totalInvQty}</span>
                </div>
                <div>
                  <div className="text-sm font-bold text-[#2a304d]">{tr(lang, '乾坤袋', 'Inventory')}</div>
                  <div className="text-[11px] text-[#574d3f] font-sans mt-0.5">{tr(lang, '丹药装备 · 秘籍灵材', 'Pills · Gear · Materials')}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { playSound('click', isMuted); setActiveModal('shop'); }}
                className="p-4 min-h-[110px] rounded-2xl border border-amber-400/30 bg-[#8f6b2e]/[0.08] active:scale-[0.98] text-left flex flex-col justify-between cursor-pointer transition-transform"
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">🏮</span>
                  <span className="text-xs font-sans text-[#7f5b1d] tabular-nums">{S.stones}</span>
                </div>
                <div>
                  <div className="text-sm font-bold text-[#5e4315]">{tr(lang, '万宝坊市', 'Market')}</div>
                  <div className="text-[11px] text-[#574d3f] font-sans mt-0.5">{tr(lang, '珍宝奇药 · 神兵图纸', 'Elixirs · Blueprints')}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { playSound('click', isMuted); setActiveModal('formations'); }}
                className={`p-4 min-h-[110px] rounded-2xl border active:scale-[0.98] text-left flex flex-col justify-between cursor-pointer transition-transform ${
                  activeSynergies.length > 0
                    ? 'border-amber-400/50 bg-[#8f6b2e]/10'
                    : 'border-[#8f6b2e]/40 bg-[#4a3560]/[0.07]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">☯</span>
                  <span className="text-xs font-sans text-[#4a3261] tabular-nums">{S.activeFormations.length}/{FORMATIONS.length}</span>
                </div>
                <div>
                  <div className="text-sm font-bold text-[#3e2954]">{tr(lang, '守护阵盘', 'Arrays')}</div>
                  <div className="text-[11px] text-[#574d3f] font-sans mt-0.5">
                    {activeSynergies.length > 0
                      ? tr(lang, `已激活 ${activeSynergies.length} 组连携`, `${activeSynergies.length} Synergy active`)
                      : tr(lang, '布阵护道 · 激活连携', 'Activate array synergies')}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { playSound('click', isMuted); setActiveModal('cave'); }}
                className={`p-4 min-h-[110px] rounded-2xl border active:scale-[0.98] text-left flex flex-col justify-between cursor-pointer transition-transform ${
                  gardenReady
                    ? 'border-emerald-400/50 bg-[#2e6f5e]/10'
                    : 'border-teal-400/30 bg-[#2e6f5e]/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">🏔️</span>
                  <div className="flex items-center gap-1.5">
                    {gardenReady && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400" title={tr(lang, '药园可收获', 'Herb Garden Ready')} />
                    )}
                    <span className="text-xs font-sans text-[#246153] tabular-nums">+{((caveCurrent.cultBonus) * 100).toFixed(0)}%</span>
                  </div>
                </div>
                <div>
                  <div className="text-sm font-bold text-[#1c4a40]">{tr(lang, '洞府仙居', 'Cave Dwelling')}</div>
                  <div className="text-xs text-[#383128] font-sans mt-0.5 truncate">
                    {gardenReady
                      ? tr(lang, '灵草已成熟，点击收获', 'Herbs ready to harvest')
                      : lang === 'en' ? (CAVE_EN[S.caveLv] || caveCurrent.name) : caveCurrent.name}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Bottom Summary Card */}
          <div className="p-3.5 rounded-2xl border border-[#d3c5ad] bg-[#fbf8f1] font-sans space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#574d3f]">{tr(lang, '阵法连携', 'Array Synergy')}</span>
              <span className="text-[#7f5b1d] font-medium truncate max-w-[65%]">
                {activeSynergyNames.length > 0 ? activeSynergyNames.join(' · ') : tr(lang, '尚未激活连携', 'None active')}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#574d3f]">{tr(lang, '闭关状态', 'Seclusion')}</span>
              <span className={S.seclusion?.active ? 'text-[#583b73] font-medium' : 'text-[#574d3f]'}>
                {S.seclusion?.active ? tr(lang, '闭关潜修中', 'In Seclusion') : tr(lang, '当前空闲', 'Idle')}
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: CLEAN CHRONICLE LOG */}
        <aside className={`${
          mobilePane === 'log' ? 'flex flex-1 min-h-0' : 'hidden'
        } lg:flex lg:flex-none w-full lg:w-[340px] xl:w-[370px] shrink-0 lg:border-l border-[#d8ccb7] bg-[#efe7d8]/70 flex-col min-h-0`}>
          <div className="px-4 py-3 border-b border-[#d8ccb7] space-y-2.5 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#26211b] tracking-wider flex items-center gap-2">
                <Scroll size={15} className="text-[#a63a2a]" />
                <span>{tr(lang, '仙灵秘录', 'Chronicle Log')}</span>
              </span>
              <button
                onClick={() => setLogs(logs.slice(-2))}
                className="text-xs text-[#574d3f] hover:text-[#1f1c17] font-sans cursor-pointer px-2 py-1 rounded hover:bg-[#e7dece] transition-colors"
              >
                {tr(lang, '精简', 'Clear')}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1 p-0.5 rounded-lg bg-[#efe7d8] border border-[#d8ccb7] font-sans">
              {([
                { key: 'all', label: tr(lang, '全部', 'All') },
                { key: 'combat', label: tr(lang, '战斗', 'Combat') },
                { key: 'loot', label: tr(lang, '收获', 'Loot') },
                { key: 'system', label: tr(lang, '系统', 'Sys') },
              ] as const).map(f => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setLogFilter(f.key)}
                  className={`h-7 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    logFilter === f.key
                      ? 'bg-[#dfd3be] text-[#1f1c17] font-medium'
                      : 'text-[#574d3f] hover:text-[#26211b]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 p-4 overflow-y-auto space-y-2.5 min-h-0 font-sans text-[13px] leading-relaxed">
            {(() => {
              const filteredLogs = logs.filter(log => {
                if (logFilter === 'all') return true;
                if (logFilter === 'combat') return log.type === 'combat' || log.type === 'danger';
                if (logFilter === 'loot') return log.type === 'gold' || log.type === 'success' || log.type === 'dao' || log.type === 'achieve';
                return log.type === 'system' || log.type === 'info' || log.type === 'title';
              });
              if (filteredLogs.length === 0) {
                return (
                  <p className="text-xs text-[#574d3f] text-center py-8">
                    {tr(lang, '暂无此类记录', 'No entries in this category')}
                  </p>
                );
              }
              return filteredLogs.map(log => {
                let textCol = 'text-[#383128]';
                if (log.type === 'title') textCol = 'text-[#7d281c] font-semibold border-b border-[#d8ccb7] pb-1.5';
                else if (log.type === 'system') textCol = 'text-[#574d3f]';
                else if (log.type === 'success') textCol = 'text-[#2e6f5e]';
                else if (log.type === 'danger') textCol = 'text-[#a63a2a]';
                else if (log.type === 'gold') textCol = 'text-[#7f5b1d] font-medium';
                else if (log.type === 'combat') textCol = 'text-[#87471c]';
                else if (log.type === 'dao') textCol = 'text-[#583b73] font-medium';
                else if (log.type === 'info') textCol = 'text-[#20596c]';

                return (
                  <div key={log.id} className={`${textCol} flex items-start gap-1.5`}>
                    {log.type !== 'title' && <span className="text-[#6b5f4f] select-none">·</span>}
                    <span className="break-words">{log.text}</span>
                  </div>
                );
              });
            })()}
            <div ref={logEndRef} />
          </div>
        </aside>
      </div>

      {/* MOBILE PINNED BOTTOM NAVIGATION BAR (< lg) */}
      <nav className="lg:hidden h-14 shrink-0 border-t border-[#cfc0a7] bg-[#efe7d8]/95 backdrop-blur-md grid grid-cols-4 items-center px-2 font-sans">
        {([
          { key: 'play', label: tr(lang, '修行', 'Play'), Icon: Flame, alert: canAttemptBreakthrough || claimableAchCount > 0 },
          { key: 'status', label: tr(lang, '道体', 'Stats'), Icon: User, alert: false },
          { key: 'treasure', label: tr(lang, '百宝', 'Bag'), Icon: ShoppingBag, alert: gardenReady },
          { key: 'log', label: tr(lang, '秘录', 'Log'), Icon: Scroll, alert: false },
        ] as const).map(({ key, label, Icon, alert }) => {
          const active = mobilePane === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => { playSound('click', isMuted); setMobilePane(key); }}
              className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                active ? 'text-[#a63a2a]' : 'text-[#574d3f] hover:text-[#26211b]'
              }`}
            >
              <span className="relative">
                <Icon size={18} className={active ? 'text-[#a63a2a]' : ''} />
                {alert && (
                  <span className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-amber-400" />
                )}
              </span>
              <span className="text-xs font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* RENDER MODAL OVERLAYS */}

      {/* 1. Breakthrough Modal */}
      {activeModal === 'breakthrough' && (
        <div
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1812]/50 backdrop-blur-md"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="max-w-sm w-full p-6 border border-[#8f6b2e]/40 bg-[#f7f2e8] rounded-2xl text-center space-y-5 shadow-2xl"
          >
            <h3 className="text-base font-bold tracking-widest text-[#7d281c]">
              {tr(lang, '渡劫破境', 'Breakthrough')}
            </h3>
            <div>
              <p className="text-sm font-semibold text-[#26211b]">
                {realmLabel(lang, S.realm, rCurrent.name)} → {rNext ? realmLabel(lang, S.realm + 1, rNext.name) : ''}
              </p>
              <p className="text-sm text-[#2e6f5e] font-sans font-bold mt-2.5 tabular-nums">
                {tr(lang, `成功率：${btChancePct.toFixed(1)}%`, `Success Chance: ${btChancePct.toFixed(1)}%`)}
              </p>
              <p className="text-xs text-[#574d3f] font-sans mt-1.5 tabular-nums">
                {tr(lang, '基础', 'Base')} {(rNext!.baseChance * 100).toFixed(0)}% + {tr(lang, '悟性', 'Wit')} {(S.wit * 1.2).toFixed(1)}%
                {S.btBoost > 0 ? ` + ${tr(lang, '丹药', 'Pill')} ${Math.floor(S.btBoost * 100)}%` : ''}
                {tribWeaponBonus.btBonus > 0 ? ` + ${tr(lang, '神兵', 'Relics')} ${Math.round(tribWeaponBonus.btBonus * 100)}%` : ''}
                {karmaBonus.btBonus > 0 ? ` + ${tr(lang, '功德', 'Karma')} ${Math.round(karmaBonus.btBonus * 100)}%` : ''}
                {rootMeta.btBonus > 0 ? ` + ${tr(lang, '灵根', 'Root')} ${Math.round(rootMeta.btBonus * 100)}%` : ''}
                {S.season === 3 ? ` + ${tr(lang, '秋序', 'Autumn')} 3%` : ''}
              </p>
            </div>
            <div className="flex gap-2.5 font-sans">
              <button
                onClick={confirmBreakthrough}
                className="flex-1 h-10 border border-emerald-500/40 hover:bg-[#2e6f5e]/14 text-[#24614f] text-[13px] font-medium rounded-xl cursor-pointer whitespace-nowrap"
              >
                {tr(lang, '立即突破', 'Break Through')}
              </button>
              <button
                onClick={() => setActiveModal(null)}
                className="flex-1 h-10 border border-[#c7b79c] text-[#574d3f] hover:text-[#26211b] text-[13px] rounded-xl cursor-pointer whitespace-nowrap"
              >
                {tr(lang, '取消', 'Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1.5 Lightning Tribulation Modal */}
      {activeModal === 'tribulation' && tribState && (() => {
        const targetRealmObj = REALMS[tribState.targetRealm];
        const maxHp = calcMaxHp();
        const maxSp = calcMaxSp();
        const tribPillCount = countItem('pill_trib');
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/88 backdrop-blur-md">
            <div className={`max-w-md w-full p-6 border border-amber-400/50 bg-gradient-to-b from-indigo-950/50 to-[#0b0b14] rounded-2xl space-y-4 shadow-2xl ${tribShake ? 'anim-hit-shake anim-flash-gold' : ''}`}>
              <div className="text-center space-y-1">
                <h3 className="text-base font-bold tracking-widest text-[#7f5b1d]">
                  {tr(lang, '⚡ 天劫降临 · 渡劫破境', '⚡ Lightning Tribulation')}
                </h3>
                <p className="text-xs text-[#383128] font-sans">
                  {realmLabel(lang, S.realm, rCurrent.name)} → {targetRealmObj ? realmLabel(lang, tribState.targetRealm, targetRealmObj.name) : ''}
                </p>
                <p className="text-xs text-[#6e4f19]/90 font-sans tabular-nums">
                  {tr(lang, `第 ${tribState.wave} / ${tribState.totalWaves} 道雷劫`, `Wave ${tribState.wave} / ${tribState.totalWaves}`)}
                  {tribState.mitigationTurns > 0 ? tr(lang, ' · 金钟减伤中', ' · Shielded') : ''}
                </p>
              </div>

              <div className="space-y-2 font-sans">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="text-[#24614f]">{tr(lang, '气血 HP', 'HP')}</span>
                  <span className="text-[#26211b]">{S.hp} / {maxHp}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#ddd2be] overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-200" style={{ width: `${Math.min(100, (S.hp / Math.max(1, maxHp)) * 100)}%` }} />
                </div>
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="text-[#1f5c6b]">{tr(lang, '灵力 SP', 'SP')}</span>
                  <span className="text-[#26211b]">{S.sp} / {maxSp}</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#ddd2be] overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-sky-500 to-indigo-400 transition-all duration-200" style={{ width: `${Math.min(100, (S.sp / Math.max(1, maxSp)) * 100)}%` }} />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#efe7d8] border border-[#d8ccb7] space-y-1 text-xs font-sans max-h-28 overflow-y-auto">
                {tribState.waveLog.map((line, i) => (
                  <p key={i} className={i === tribState.waveLog.length - 1 ? 'text-[#6e4f19]' : 'text-[#574d3f]'}>
                    {line}
                  </p>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 font-sans">
                <button
                  type="button"
                  onClick={() => resolveTribulationWave('endure')}
                  className="h-10 px-2 rounded-xl border border-rose-400/45 bg-rose-500/12 hover:bg-rose-500/22 text-[#7d261a] text-xs font-medium cursor-pointer"
                >
                  {tr(lang, '引雷硬抗', 'Endure')}
                </button>
                <button
                  type="button"
                  disabled={S.sp < 20}
                  onClick={() => resolveTribulationWave('shield')}
                  className={`h-10 px-2 rounded-xl border text-xs font-medium cursor-pointer ${
                    S.sp >= 20
                      ? 'border-cyan-400/45 bg-cyan-500/12 hover:bg-cyan-500/22 text-[#1c4f5c]'
                      : 'border-[#d8ccb7] text-[#7d705e] cursor-not-allowed'
                  }`}
                >
                  {tr(lang, '金钟(20SP)', 'Shield(20)')}
                </button>
                <button
                  type="button"
                  disabled={tribPillCount <= 0}
                  onClick={() => resolveTribulationWave('pill')}
                  className={`h-10 px-2 rounded-xl border text-xs font-medium cursor-pointer tabular-nums ${
                    tribPillCount > 0
                      ? 'border-amber-400/50 bg-[#8f6b2e]/14 hover:bg-amber-500/25 text-[#6e4f19]'
                      : 'border-[#d8ccb7] text-[#7d705e] cursor-not-allowed'
                  }`}
                >
                  {tr(lang, `渡劫丹(${tribPillCount})`, `Pill(${tribPillCount})`)}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 2. Inventory Modal */}
      {activeModal === 'inventory' && (
        <InventoryModal
          lang={lang}
          state={S}
          filter={invFilter}
          onFilterChange={setInvFilter}
          onQuickEquip={handleQuickEquip}
          onToggleAutoSell={handleToggleAutoSell}
          onSellWeakGear={handleSellWeakGear}
          onUnequip={unequipItem}
          onUseItem={useInventoryItem}
          onSellItem={sellInventoryItem}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* 3. Shop Modal */}
      {activeModal === 'shop' && (
        <ShopModal
          lang={lang}
          state={S}
          filter={shopFilter}
          nowMs={nowMs}
          onFilterChange={setShopFilter}
          onBuy={buyMarketItem}
          onBuyAuctionLot={handleBuyAuctionLot}
          onRefreshAuction={handleRefreshAuction}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* 4. Cave Dwelling Modal */}
      {activeModal === 'cave' && (
        <CaveModal
          lang={lang}
          state={S}
          rates={getSeclusionRates()}
          secludeHours={secludeHours}
          nowMs={nowMs}
          seclusionTickMs={SECLUSION_TICK_MS}
          onSetSecludeHours={setSecludeHours}
          onStartSeclusion={startSeclusion}
          onStopSeclusionEarly={stopSeclusionEarly}
          onUnlockGarden={unlockGarden}
          onPlantGarden={plantGarden}
          onHarvestGarden={harvestGarden}
          onUpgradeCave={upgradeCaveDwelling}
          onPlayClick={() => playSound('click', isMuted)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* 5. Sect Contribution Shop Modal */}
      {activeModal === 'sectShop' && (
        <SectShopModal
          lang={lang}
          state={S}
          onBuySectItem={(item, rankLocked, rankLabel) => {
            playSound('click', isMuted);
            if (rankLocked) {
              addLog(tr(lang, `职位不足！兑换【${item.name}】需晋升为【${rankLabel}】。`, `Rank too low! Requires [${rankLabel}].`), 'danger');
              return;
            }
            if (S.sectContribute < item.cost) {
              addLog(tr(lang, '仙门奉献值功高不足！无法支取。', 'Insufficient Sect Contribution!'), 'danger');
              return;
            }
            const nextInv = [...S.inv];
            const existing = nextInv.find(x => x.id === item.id);
            if (existing) existing.qty += item.quantity;
            else nextInv.push({ id: item.id, qty: item.quantity });
            addLog(tr(lang, `兑换成功！耗费 ${item.cost} 奉献值领取【${item.name}】×${item.quantity}。`, `Exchanged ${item.cost} Contrib for [${itemName(lang, item.id, item.name)}] ×${item.quantity}.`), 'gold');
            setS(prev => ({
              ...prev,
              sectContribute: prev.sectContribute - item.cost,
              inv: nextInv,
            }));
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* 6. Formations / Arrays Modal */}
      {activeModal === 'formations' && (
        <div
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1812]/50 backdrop-blur-md"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="max-w-4xl w-full max-h-[86vh] border border-[#c7b79c] bg-[#f7f2e8] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#d8ccb7] flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
                  className={`w-7 h-7 rounded-full border border-dashed flex items-center justify-center text-sm select-none ${
                    activeSynergies.length > 0
                      ? 'border-amber-300 bg-[#8f6b2e]/16 text-[#6e4f19] shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                      : 'border-amber-400/60 bg-[#8f6b2e]/10 text-[#7f5b1d] shadow-[0_0_10px_rgba(245,158,11,0.25)]'
                  }`}
                >
                  ☯
                </motion.div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-sm font-bold text-[#26211b] tracking-widest">{tr(lang, '守护阵盘', 'Guardian Arrays')}</h3>
                  <span className="text-xs text-[#6b5f4f] font-sans tabular-nums">
                    {tr(lang, `已布 ${S.activeFormations.length}/${FORMATIONS.length} · 连携 ${activeSynergies.length}/${FORMATION_SYNERGIES.length}`, `Active ${S.activeFormations.length}/${FORMATIONS.length} · Syn ${activeSynergies.length}/${FORMATION_SYNERGIES.length}`)}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="text-[#574d3f] hover:text-[#1f1c17] text-[13px] font-sans cursor-pointer whitespace-nowrap shrink-0"
              >
                {tr(lang, '关闭', 'Close')}
              </button>
            </div>
            
            <div className="flex-1 p-6 overflow-y-auto space-y-5">
              {/* Central Array Core & Synergy Hub Banner */}
              <div
                className={`p-5 rounded-2xl border relative overflow-hidden transition-all duration-300 ${
                  activeSynergies.length > 0
                    ? 'bg-gradient-to-br from-amber-950/35 via-[#efe7d8]/80 to-purple-950/30 border-amber-400/50 shadow-[0_0_28px_rgba(251,191,36,0.18)]'
                    : 'bg-gradient-to-r from-[#4a3560]/10 via-[#efe7d8]/60 to-amber-950/30 border-purple-500/20'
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
                            ? 'border-amber-300 bg-[#8f6b2e]/16 shadow-[0_0_20px_rgba(251,191,36,0.4)]'
                            : 'border-amber-400/60 bg-[#8f6b2e]/10 shadow-[0_0_15px_rgba(245,158,11,0.25)]'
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
                        <h4 className="text-sm font-bold text-[#7f5b1d] font-serif tracking-wider">
                          {tr(lang, '守护阵盘周天中枢', 'Array Core & Synergy Hub')}
                        </h4>
                        <span className="text-xs text-[#574d3f] font-sans tabular-nums">
                          {tr(lang, '运转阵法', 'Active')}: <span className="text-[#2e6f5e] font-bold">{S.activeFormations.length}</span> / {FORMATIONS.length}
                        </span>
                        <span className="text-[#7d705e]">·</span>
                        <span className="text-xs text-[#574d3f] font-sans tabular-nums">
                          {tr(lang, '阵法连携', 'Synergies')}: <span className={activeSynergies.length > 0 ? 'text-[#7f5b1d] font-bold' : 'text-[#574d3f] font-medium'}>{activeSynergies.length}</span> / {FORMATION_SYNERGIES.length}
                        </span>
                      </div>
                      <p className="text-xs text-[#574d3f] mt-1 leading-relaxed font-sans">
                        {activeSynergies.length > 0
                          ? tr(lang, '✦ 金辉共鸣已成！连携大阵正协同周天法则运转，联动属性已实时灌注本命修为与攻防面板。', '✦ Synergy resonance active! Linked arrays are boosting your stats and cultivation live.')
                          : S.activeFormations.length > 0
                            ? tr(lang, '✦ 诸天星位阵眼互为犄角，若再激活成对连携阵法即可引动金色共鸣增幅。', '✦ Activate matching array pairs to trigger golden synergy bonuses.')
                            : tr(lang, '✧ 阵盘诸位尚处静默状态，激活特定双阵组合即可唤醒高阶阵法连携。', '✧ Array slots are idle. Activate pairs of arrays to unlock synergies.')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Hub Synergy Status & Full Recipe Progress Strip */}
                <div className="mt-4 pt-3.5 border-t border-[#d8ccb7] relative z-10">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold text-[#6e4f19] tracking-wider font-serif flex items-center gap-2">
                      <span>{tr(lang, '✦ 阵法连携联动谱', '✦ Synergy Pairs')}</span>
                      {activeSynergies.length > 0 && (
                        <span className="text-[10px] font-sans font-semibold text-[#7f5b1d] bg-amber-400/15 border border-amber-400/40 px-2 py-0.5 rounded shadow-[0_0_10px_rgba(251,191,36,0.25)]">
                          {tr(lang, '联动加成生效中', 'Active')}
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-[#574d3f] font-sans tabular-nums">
                      {tr(lang, `已共鸣 ${activeSynergies.length}/${FORMATION_SYNERGIES.length} 组`, `${activeSynergies.length}/${FORMATION_SYNERGIES.length} active`)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {FORMATION_SYNERGIES.map(syn => {
                      const matchedCount = syn.requires.filter(reqId => S.activeFormations.includes(reqId)).length;
                      const isSynergyActive = matchedCount === syn.requires.length;
                      const synEn = FORMATION_SYNERGY_EN[syn.id];
                      const reqNames = syn.requires.map(reqId => ({
                        id: reqId,
                        name: lang === 'en' ? (FORMATION_EN[reqId]?.name || reqId) : (FORMATIONS.find(f => f.id === reqId)?.name || reqId),
                        owned: S.activeFormations.includes(reqId)
                      }));

                      return (
                        <div
                          key={syn.id}
                          className={`relative rounded-xl p-3 border transition-all duration-200 overflow-hidden ${
                            isSynergyActive
                              ? 'border-amber-400/75 bg-gradient-to-br from-amber-500/15 via-[#f3ece0]/90 to-amber-900/20 shadow-[0_0_18px_rgba(251,191,36,0.24)]'
                              : matchedCount === 1
                                ? 'border-amber-500/25 bg-[#f0e8da]/60'
                                : 'border-[#d8ccb7] bg-[#f0e8da]/40 opacity-85'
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
                              <span className={`text-xs font-bold font-serif truncate ${isSynergyActive ? 'text-[#6e4f19]' : 'text-[#383128]'}`}>
                                {lang === 'en' && synEn ? synEn.name : syn.name}
                              </span>
                            </div>
                            <span
                              className={`text-[11px] font-sans font-bold tabular-nums shrink-0 ${
                                isSynergyActive
                                  ? 'text-[#7f5b1d] drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]'
                                  : matchedCount === 1
                                    ? 'text-[#8f6b2e]/80'
                                    : 'text-[#6b5f4f]'
                              }`}
                            >
                              {isSynergyActive ? tr(lang, '✦ 已连携 2/2', '✦ Active 2/2') : `${matchedCount}/2`}
                            </span>
                          </div>

                          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-sans relative z-10 flex-wrap">
                            {reqNames.map((req, idx) => (
                              <React.Fragment key={req.id}>
                                <span className={req.owned ? 'text-[#7f5b1d] font-medium' : 'text-[#6b5f4f]'}>
                                  {req.owned ? '✓' : '○'} {req.name}
                                </span>
                                {idx === 0 && <span className="text-[#7d705e]">+</span>}
                              </React.Fragment>
                            ))}
                          </div>

                          <div className={`mt-1 text-[11px] font-sans relative z-10 flex items-center gap-1.5 flex-wrap ${isSynergyActive ? 'text-[#5e4315] font-medium' : 'text-[#574d3f]'}`}>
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
                          ? 'border border-amber-400/80 ring-1 ring-amber-400/35 bg-gradient-to-br from-amber-950/35 via-[#f3ece0] to-[#efe7d8]/95 shadow-[0_0_28px_rgba(251,191,36,0.30)]'
                          : active
                            ? `border ${meta.borderColor} bg-gradient-to-br from-[#efe7d8]/90 via-[#f3ece0] to-[#efe7d8]/90 shadow-[0_0_20px_${meta.glowColor}]`
                            : 'border border-[#c9b99e]/80 bg-[#ebe2d2]/30 hover:border-[#bca98c]/80'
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
                                      ? 'border-amber-300 bg-amber-400/20 text-[#6e4f19] shadow-[0_0_14px_rgba(251,191,36,0.65)]'
                                      : 'border-amber-400/50 bg-[#8f6b2e]/10 shadow-[0_0_8px_rgba(245,158,11,0.3)]'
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
                              <div className="w-7 h-7 rounded-full border border-[#c9b99e] bg-[#f0e8da]/60 flex items-center justify-center text-sm opacity-60">
                                ☸️
                              </div>
                            )}

                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`text-sm font-bold font-serif ${hasSynergy ? 'text-[#5e4315] drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]' : active ? 'text-[#6e4f19] drop-shadow-[0_0_6px_rgba(251,191,36,0.3)]' : 'text-[#26211b]'}`}>
                                  {lang === 'en' ? (FORMATION_EN[form.id]?.name || form.name) : form.name}
                                </span>
                                {active && (
                                  <span className="text-[11px] text-[#7f5b1d]/90 font-sans">
                                    · {tr(lang, '护持中', 'Active')}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#574d3f] mt-0.5 leading-snug">{lang === 'en' ? (FORMATION_EN[form.id]?.desc || form.desc) : form.desc}</p>
                            </div>
                          </div>

                          {/* Live Dynamic Status Indicator */}
                          {active && (
                            <div className="flex flex-col items-end shrink-0">
                              {hasSynergy ? (
                                <span className="text-[11px] text-[#6e4f19] font-bold bg-[#8f6b2e]/16 border border-amber-400/60 px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-[0_0_12px_rgba(251,191,36,0.35)]">
                                  <span>✦</span>
                                  <span>金辉连携</span>
                                </span>
                              ) : (
                                <span className="text-[11px] text-[#2e6f5e] font-bold bg-[#2e6f5e]/14 border border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                  周天运转
                                </span>
                              )}
                              <span className="text-[10px] text-[#6b5f4f] font-sans mt-1 tracking-tight tabular-nums">
                                {hasSynergy ? '连携共鸣 100%' : '共鸣率 100%'}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Golden Synergy Resonance Strip inside card when linked */}
                        {hasSynergy && (
                          <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-[#8f6b2e]/10 border border-amber-400/40 relative z-10 flex items-center justify-between gap-2 shadow-[0_0_12px_rgba(251,191,36,0.16)]">
                            <span className="text-[11px] font-bold text-[#6e4f19] font-serif truncate">
                              ✦ 连携：{linkedSynergies.map(s => s.name).join(' · ')}
                            </span>
                            <span className="text-[11px] text-[#7f5b1d] font-sans shrink-0 tabular-nums">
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
                              className={`relative overflow-hidden p-2.5 rounded-xl bg-[#1c1812]/35 border flex items-center justify-between backdrop-blur-sm ${
                                hasSynergy ? 'border-amber-400/45' : 'border-[#c7b79c]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center text-base shadow-inner shrink-0 select-none ${
                                  hasSynergy ? 'bg-[#8f6b2e]/14 border-amber-400/40' : 'bg-white/5 border-[#c7b79c]'
                                }`}>
                                  {meta.icon}
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] text-[#574d3f]">{tr(lang, '大阵加持:', 'Array Boost:')}</span>
                                    <span className="text-[13px] font-bold text-[#7f5b1d] font-sans tracking-wide">
                                      {lang === 'en' && FORMATION_META_EN[form.id] ? FORMATION_META_EN[form.id].attrName : meta.attrName}
                                    </span>
                                    <span className="text-sm font-extrabold text-[#6e4f19] font-sans tabular-nums drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]">
                                      {meta.formattedVal}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-[#574d3f] font-serif flex items-center gap-1">
                                    <span className="text-[#8f6b2e]/80">✦ {lang === 'en' && FORMATION_META_EN[form.id] ? FORMATION_META_EN[form.id].energyType : meta.energyType}:</span>
                                    <span className="text-[#6b5f4f] truncate max-w-[160px] sm:max-w-none">{lang === 'en' && FORMATION_META_EN[form.id] ? FORMATION_META_EN[form.id].streamText : meta.streamText}</span>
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
                                  className="absolute right-0 text-xs font-black text-[#7f5b1d] font-sans tabular-nums tracking-wider pointer-events-none select-none drop-shadow-[0_0_8px_rgba(245,158,11,0.9)] whitespace-nowrap"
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
                                    hasSynergy ? 'text-[#6e4f19] drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]' : 'text-[#583b73]'
                                  }`}
                                >
                                  {hasSynergy ? '✦ 连携金辉' : '✦ 阵力灌注'}
                                </motion.div>
                              </div>
                            </motion.div>

                            {/* Cosmic Energy Flow Conduit Bar */}
                            <div className="w-full h-1.5 bg-[#f0e8da]/80 rounded-full overflow-hidden mt-2 border border-white/[0.03] relative">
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
                      <div className="mt-3 flex justify-between items-center text-xs relative z-10 pt-2.5 border-t border-[#e3d9c7]">
                        {active ? (
                          <>
                            <span className="text-[11px] text-[#6b5f4f] font-sans">
                              {hasSynergy ? '金色阵纹共鸣 · 永久护持洞天' : '已融合法器核心 · 永久护持洞天'}
                            </span>
                            <span className={`text-[11px] font-sans font-medium flex items-center gap-1 px-2.5 py-0.5 rounded border ${
                              hasSynergy
                                ? 'text-[#6e4f19] bg-[#8f6b2e]/14 border-amber-400/40 shadow-[0_0_10px_rgba(251,191,36,0.2)]'
                                : 'text-[#2e6f5e] bg-[#2e6f5e]/10 border-emerald-500/20'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full animate-ping ${hasSynergy ? 'bg-amber-300' : 'bg-emerald-400'}`}></span>
                              {hasSynergy ? '连携金辉盛放' : '大阵威能盛放中'}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-xs text-[#574d3f] italic tabular-nums">
                              需 {matName}: <span className={ownedMat >= matQty ? 'text-[#26211b]' : 'text-[#a63a2a]'}>{ownedMat}</span>/{matQty}
                            </span>
                            <button
                              onClick={() => setupFormation(form)}
                              className="h-8 px-3.5 border border-[#8f6b2e]/40 text-[#a63a2a] hover:text-[#1f1c17] rounded-lg hover:bg-[#4a3560]/14 active:scale-95 text-xs font-sans transition-all flex items-center gap-1 shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>筑阵：灵石</span>
                              <span className="font-bold text-[#7f5b1d] tabular-nums">{form.cost}</span>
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

      {/* 7. Save Export / Import Modal */}
      {activeModal === 'backup' && (
        <BackupModal
          lang={lang}
          exportCode={exportCode}
          importCode={importCode}
          backupCopied={copiedBackup}
          backupMsg={backupMsg}
          onImportCodeChange={setImportCode}
          onCopy={copyExportCode}
          onImport={handleImportSave}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* 8. Auto-Claimed Offline Progress Summary Modal */}
      <AnimatePresence>
        {offlineGains && (
          <OfflineModal
            lang={lang}
            gains={offlineGains}
            onClose={() => setOfflineGains(null)}
          />
        )}
      </AnimatePresence>

      {/* 9. Reincarnation Prestige & Permanent Karma Perks Modal */}
      <AnimatePresence>
        {showReincModal && (
          <ReincarnationModal
            lang={lang}
            state={S}
            onClose={() => setShowReincModal(false)}
            onReincarnate={doReincarnate}
            onBuyPerk={buyKarmaPerk}
          />
        )}
      </AnimatePresence>

      {/* 10. In-App Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setShowResetConfirm(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1812]/50 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.16 }}
              onClick={e => e.stopPropagation()}
              className="max-w-sm w-full p-6 border border-rose-500/30 bg-[#f7f2e8] rounded-2xl space-y-4 shadow-2xl text-center"
            >
              <div className="w-10 h-10 rounded-full bg-[#a63a2a]/12 border border-rose-400/30 flex items-center justify-center mx-auto">
                <Trash2 size={18} className="text-[#a63a2a]" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-[#1f1c17] tracking-wider">
                  {tr(lang, '确认重置存档？', 'Reset All Progress?')}
                </h3>
                <p className="text-xs text-[#574d3f] font-sans leading-relaxed">
                  {tr(lang, '此操作将清除本地全部修为、物品与轮回记录，且无法撤销。建议先在设置中导出存档码。', 'This permanently clears all local progress and cannot be undone. Export your save code first if needed.')}
                </p>
              </div>
              <div className="flex gap-2.5 font-sans pt-1">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 h-10 rounded-xl border border-[#c1b094] text-[#26211b] hover:bg-[#e3d9c7] text-xs font-medium cursor-pointer transition-colors"
                >
                  {tr(lang, '取消', 'Cancel')}
                </button>
                <button
                  type="button"
                  onClick={confirmHardReset}
                  className="flex-1 h-10 rounded-xl border border-rose-500/50 bg-[#a63a2a]/16 hover:bg-[#a63a2a]/22 text-[#7d261a] text-xs font-semibold cursor-pointer transition-colors"
                >
                  {tr(lang, '确认重置', 'Reset Save')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 11. Branching Realm Encounter Modal */}
      <AnimatePresence>
        {activeEncounter && (
          <EncounterModal
            lang={lang}
            event={activeEncounter}
            stones={S.stones}
            onChoose={handleEncounterChoice}
            onClose={() => setActiveEncounter(null)}
          />
        )}
      </AnimatePresence>

      <OfflineIndicator lang={lang} />

    </div>
  );
}
