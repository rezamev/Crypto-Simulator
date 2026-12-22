# 潮汐交易所 · Tidal Exchange

单机虚拟币市场模拟游戏。用 10,000 USDT 模拟资金开始交易，也可以在舆论广场发布观点，观察散户、趋势交易者和研究机构的反应。

## 开始游戏

下载仓库并解压，用 Chrome 或 Edge 打开 `outputs/Tidal.html`。成品包含全部资源，可离线运行。直接玩游戏无需安装开发工具。

- 在交易市场选择币种，输入金额买入，或按持仓数量卖出。限价单可在委托订单中撤销。
- 在舆论广场选择币种和看涨、看跌方向。NPC 按标签响应，正文供自己记录判断。60 个游戏分钟后结算预测。
- 页面隐藏时市场暂停。存档保存在本机浏览器，移动文件、更换浏览器或切换版本前，建议在设置中导出 JSON 备份。

所有行情、交易及新闻均为模拟内容。游戏不接入真实交易所。

## 开发与测试

在仓库根目录运行以下命令。构建和压力测试只使用 Node.js 内置模块，当前版本在 Node.js 24 上验证。

```sh
node work/build.cjs
node work/stress.cjs
git diff --exit-code -- outputs/Tidal.html
```

最后一条命令用于检查已提交的成品与源码是否一致。更新游戏时，重新构建并将源码和成品一起提交。

安装 Playwright 并准备本机 Chrome 或 Edge 后，可以运行对应浏览器的交易、舆论和存档测试。

```sh
npm install --no-save --package-lock=false playwright
node work/test.cjs
node work/test.cjs msedge
```

## 文件与分支

| 路径 | 内容 |
| --- | --- |
| `work/engine.js` | 市场、交易撮合、新闻、NPC 和目标 |
| `work/page.html`、`work/*.css` | 页面结构和样式 |
| `work/ui.js`、`work/chart.js`、`work/social.js` | 行情、图表与舆论界面 |
| `work/main.js` | 游戏时钟、操作和存档 |
| `work/*.cjs` | 构建、压力测试和浏览器测试 |
| `outputs/Tidal.html` | 可直接运行的单文件成品 |

`main` 保存稳定版本，`develop` 用于开发。要单独查看初版，可执行 `git worktree add --detach ../Tidal-v1.0.0 v1.0.0`。版本管理不包含玩家存档。
