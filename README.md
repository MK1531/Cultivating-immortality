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

### 1. 环境准备

| 依赖 | 版本要求 | 说明 |
| --- | --- | --- |
| JDK | **21**（推荐 Temurin / Microsoft OpenJDK） | 与 `sourceCompatibility = VERSION_21` 及 CI 保持一致 |
| Android SDK | **Platform 36**、Build-Tools 36+ | `compileSdk = 36`、`minSdk = 24` |
| Gradle | **9.3.1**（已由 Wrapper 指定，无需单独安装） | 首次构建会自动下载；AGP 版本为 `9.1.1` |

配置 Android SDK 路径（二选一）：
- 在环境变量中设置 `ANDROID_HOME`（例如 Windows 下为 `C:\Users\<你的用户名>\AppData\Local\Android\Sdk`）；
- 或在项目根目录新建 `local.properties`，写入（Windows 路径用双反斜杠）：
  ```properties
  sdk.dir=C:\\Users\\<你的用户名>\\AppData\\Local\\Android\\Sdk
  ```

> **重要：先准备 `debug.keystore`**
> 仓库不提交 `debug.keystore`，但 `app/build.gradle.kts` 中 `debug` 和 `release` 两种构建类型都引用了根目录下的 `debug.keystore`。**如果不生成这个文件，直接运行 `gradlew` 会报 Keystore not found。**
>
> 在项目根目录用 JDK 自带的 `keytool` 生成一次即可（密码固定为 `android`）：
> ```bash
> keytool -genkeypair -v \
>   -keystore debug.keystore \
>   -storepass android \
>   -alias androiddebugkey \
>   -keypass android \
>   -keyalg RSA \
>   -keysize 2048 \
>   -validity 10000 \
>   -dname "CN=Android Debug,O=Android,C=US"
> ```

### 2. 本地命令行构建（用于自测）

仓库只包含 `gradlew` 脚本（未提交 `gradlew.bat`），Windows 用户请在 **Git Bash** 中执行以下命令；macOS / Linux 在终端执行即可（若提示权限不足，先运行 `chmod +x gradlew`）：

**Debug 包（直接可装、可直接覆盖安装）：**
```bash
./gradlew :app:assembleDebug
# 产物路径：app/build/outputs/apk/debug/app-debug.apk
```

**Release 包（注意：本地直出的是 debug 证书签名！）：**
```bash
./gradlew :app:assembleRelease
# 产物路径：app/build/outputs/apk/release/app-release.apk
```

> **签名差异提醒**：`build.gradle.kts` 里 `release` 默认绑定的是 `debugConfig`（即 `debug.keystore`），因此本地 `./gradlew :app:assembleRelease` 打出来的包**用的是调试证书**，与 GitHub Release 上正式证书签名的安装包**签名不同，不能直接覆盖安装**（覆盖前需先卸载旧包，注意备份存档）。本地自测装 Debug 包最省事。

### 3. 使用自己的正式证书签名（可选）

如果你有自己的正式 `.jks` 证书，想手动打出与发布版同证书签名的 APK，在 `./gradlew :app:assembleRelease` 之后执行（macOS / Linux / Git Bash 通用）：

```bash
# 1. 找到 SDK build-tools 目录
BUILD_TOOLS=$(ls -d "$ANDROID_HOME/build-tools"/* | sort -V | tail -n 1)

# 2. 对齐并重新签名（把 release.jks 换成你的证书路径）
APK="app/build/outputs/apk/release/app-release.apk"
"$BUILD_TOOLS/zipalign" -f -p 4 "$APK" app-release-aligned.apk

"$BUILD_TOOLS/apksigner" sign \
  --ks release.jks \
  --ks-key-alias <你的别名> \
  --out app-release-signed.apk \
  app-release-aligned.apk

# 3. 校验签名
"$BUILD_TOOLS/apksigner" verify --print-certs app-release-signed.apk
```

### 4. 用 Android Studio 构建

1. 用 Android Studio 打开项目根目录（`Gradle` 版本由 `gradle/wrapper/gradle-wrapper.properties` 指定为 `9.3.1`）。
2. 按提示让 IDE 完成 Gradle Sync（确认 Project Structure 里的 Gradle JDK 选的是 **21**）。
3. 生成根目录的 `debug.keystore`（见上文命令），或运行 `Build > Clean Project` 后点击 **Run ▶** 直接安装调试版。
4. 如需打包安装包，菜单选择 **Build > Generate Signed Bundle / APK...** 按向导生成 APK 或 AAB。

### 5. GitHub Actions 在线构建（与正式 Release 同款签名）

不想配本地环境时，仓库内置了两个工作流（位于 `.github/workflows/`）：

| 工作流 | 触发方式 | 产物与发布行为 |
| --- | --- | --- |
| **Build Signed Release APK** (`build-release-apk.yml`) | 推送 `v*` 标签，或在 Actions 页面手动 `Run workflow` | 编译 Release APK → 用正式证书 `zipalign` + `apksigner` 重签名 → 上传 30 天构建产物 `app-release-apk`。**推送 `v*` 标签时**还会自动创建/更新对应的 GitHub Release 并附加 `app-release-signed.apk`（手动触发不会改动 Release）。 |
| **Build Signed Release AAB** (`build-release-aab.yml`) | 仅支持手动 `Run workflow` | 构建 `.aab` → 移除调试签名后用 `jarsigner` 重签 → 上传构建产物 `app-release-aab`，用于应用商店上架。 |

这两个工作流依赖仓库的 4 个 Secrets（本仓库已配置好，Fork 出去使用需自行配置）：

- `KEYSTORE_BASE64`：正式证书库文件（`.jks`）的 Base64 字符串（生成命令示例：macOS/Linux `base64 -i release.jks | tr -d '\n'`，Windows PowerShell `[Convert]::ToBase64String([IO.File]::ReadAllBytes("release.jks"))`）
- `KEYSTORE_PASSWORD`：证书库密码
- `KEY_ALIAS`：密钥别名
- `KEY_PASSWORD`：密钥密码

只有仓库所有者和拥有写权限（Write）的协作者能触发工作流或使用这些 Secrets；普通访客只能查看代码和构建日志。
