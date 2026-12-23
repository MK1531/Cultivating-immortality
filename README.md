# 文字修仙（Ink Immortal）— Android

一款水墨宣纸风格的国风修仙放置 RPG 的原生 Android 重写版，使用 **Kotlin**、**Jetpack Compose** 与 **Material 3** 构建。

## 主要特性

- **修炼与天劫**：打坐聚气、自动修炼（筑基期解锁）、境界突破、带可交互天兆的多波次天劫；五行灵根与业力重铸、洞府升级、阵法与阵法协同，以及心法系统。
- **宗门与宗门大比**：加入四大宗门之一，领取轮换的季节法旨，执行宗门任务，修习秘术，在宗门宝库兑换物品，并参与三轮制的宗门大比淘汰赛。
- **炼丹与炼器**：五阶丹炉（带变异几率与保药效果）、批量炼丹；法宝打造、强化、附魔、带锁定词条槽的词条重铸；法宝套装、天阶神兵与渡劫遗宝。
- **冒险与战斗**：四大秘境，带分支的随机遭遇；内置回合制战斗（支持技能、丹药与自动战斗）、带迷雾的 5×5 圣所棋盘，以及无尽妖塔。
- **悟道与剧情**：悟道、道心、灵宝；五章分支主线剧情及支线，道途倾向追踪，以及永久的结局图鉴加成。
- **同伴、灵宠与历练**：四位同伴，含好感等阶、赠礼、配对与双修；灵宠可进化，并支持实时倒计时的派遣历练。
- **双语界面与音效**：中/英一键切换；基于原生 `AudioTrack` 的五声音阶提示音与环境音景；离线打坐收益、base64 存档码导出/导入，以及转生业力天赋。

## 下载与安装

前往 [Releases](https://github.com/MK1531/forme/releases) 下载最新版本的 `app-release-signed.apk`，在 Android 设备上允许「安装未知来源应用」后即可安装。

- 最低系统版本：Android 7.0（API 24）
- 当前版本：1.0.0

## 技术栈

- Kotlin 2.2.10 / Jetpack Compose（BOM 2025.06.01）/ Material 3
- Android Gradle Plugin 9.1.1，JDK 21
- `compileSdk` / `targetSdk` 36，`minSdk` 24
- kotlinx.serialization（JSON 存档）、kotlinx.coroutines
- 应用包名：`com.aistudio.xiuxian.xmyrkp`

## 项目结构

```
app/src/main/java/com/example/
├── MainActivity.kt            # 应用入口
├── game/                      # 核心玩法与数据层
│   ├── CombatAndRealm.kt      # 战斗与境界
│   ├── GameSystems.kt         # 游戏系统
│   ├── Localization.kt        # 中英文本地化
│   ├── Models.kt              # 数据模型
│   ├── RootsAndAffixes.kt     # 灵根与词条
│   ├── SaveRepository.kt      # 存档读写
│   ├── SoundEngine.kt         # 音效引擎
│   └── StoryAndEncounters.kt  # 剧情与遭遇
└── ui/                        # 界面层
    ├── GameViewModel.kt
    ├── GameViewModelExtensions.kt
    ├── components/            # 水墨风通用组件与标题界面
    ├── modals/                # 事件与游戏弹窗
    ├── screens/               # 修炼、冒险、炼丹、法宝、宗门、悟道、同伴、成就等页面
    └── theme/                 # 主题
```

## 构建

需要 JDK 21 与 Android SDK（compileSdk 36）：

```bash
./gradlew :app:assembleRelease
```

仓库提供两个 GitHub Actions 工作流：

- **Build Signed Release APK**：推送 `v*` 标签或手动触发，构建 release APK 并用仓库 Secrets 中的证书签名（需配置 `KEYSTORE_BASE64`、`KEYSTORE_PASSWORD`、`KEY_ALIAS`、`KEY_PASSWORD`）；推送 `v*` 标签时会自动把 `app-release-signed.apk` 附加到对应的 GitHub Release。
- **Build Signed Release AAB**：手动触发，构建并签名用于上架的应用包（`.aab`）。
