# dsh-panel-hotkeys

DeepSeek Harness 交互面板的**全局** Enter / Esc：确认按 Enter、取消按 Esc，**焦点不在面板里也生效**。

DSH 自带的那两条快捷键是按「区域」生效的——只有当焦点落在审批卡片内时，Enter/Esc 才会触发。这个 bundle 在 `document` 上加了一层监听，于是你在页面任何位置都能用同样两个键。

| 面板 | Enter | Esc |
| --- | --- | --- |
| 审批 `[data-approval-key]` | 允许 | 拒绝 |
| 提问 `[data-question-key]` | 提交（footer 最后一个按钮） | 关闭（header 最后一个按钮） |
| 计划审查 `[data-plan-review-key]` | 确认执行 | 拒绝 |

## 行为

- 只在面板可见、且焦点在面板**之外**时接管；焦点已经在面板里时，交回 DSH 自己的处理，避免一次按键批两次。
- 以下情况不接管：正在输入框 / textarea / select / 可编辑区里打字、按住 Ctrl/Alt/Shift/Meta、输入法组合输入中、按键重复、以及 Enter 落在按钮或链接上。
- 动作是点击面板上真实的按钮，因此键盘与鼠标共用同一套「待处理请求」锁，不会产生第二条回答路径。

## 安装

**方式一：本地目录（推荐，开发时改完即生效）**

```powershell
git clone git@github.com:deangl/dsh-panel-hotkeys.git D:\git\dsh-panel-hotkeys
```

然后在「插件」页点「添加插件」选中该目录；或让 agent 调用 `plugin_manager install_bundle`，`target` 传目录绝对路径。

这种方式在 profile 里记的是 `link:`，改动仓库里的文件后刷新页面即可生效，不必重装。

**方式二：直接给 git 地址**

```powershell
dsh plugin --profile <profile> add git+ssh://git@github.com/deangl/dsh-panel-hotkeys.git
```

`dsh plugin` 会把参数转发给 profile 目录里的 pnpm。装进来的是副本，改源码后需要重新 `add`/`update`；装完到插件页启用该 bundle。

**方式三：发布到 npm 之后**

```text
plugin_manager install_bundle  target: "<包名>@<版本>"
```

发布前需要去掉 `package.json` 里的 `"private": true`，并补上 `files` / `publishConfig`。

要求 DSH `>=0.3.0-rc.1 <0.4.0-0`（见 `engines.dsh`），版本不满足会被直接拒绝加载。

## 验证

1. 把权限模式切到 `workspace-write`（审批策略 `ask`）。
2. 让 agent 在工作区之外写一个文件，审批面板弹出。
3. **不要点击面板**，直接按 Enter：动作被允许。再重复一次并按 Esc：动作被拒绝。

## 限制

- Enter 点的是面板动作行**最右**的按钮。如果将来面板多出第三个动作（例如「总是允许」），Enter 就会按到那个。
- 面板锚点（`data-*-key`）用的是 harness 的通用锚点；某个面板不再输出这些锚点时，插件会静默忽略它，而不是去猜 DOM。

## 目录结构

- `client.js` 浏览器端：keydown 监听。
- `index.js` 宿主端：空实现，只为让 Cordis loader 能加载这个包。
- `cordis.patch.yml` 插入 `dsh-panel-hotkeys` 行。
- `locale/*.json` 插件列表里的标题与描述；`icon.svg` 图标。
