# 币圈模拟器 · Crypto Simulator

单机虚拟币市场模拟游戏。新开局有 100,000 USDT 模拟资金和 0 名粉丝。你可以交易现货、开立杠杆合约，或在舆论广场观察散户、趋势交易者和研究机构的反应。

## 开始游戏

下载仓库并解压，用 Chrome 或 Edge 打开 `outputs/Tidal.html`。成品包含全部资源，可离线运行。直接玩游戏无需安装开发工具。

- 在交易市场选择币种，输入金额买入，或按持仓数量卖出。限价单可在委托订单中撤销。
- 选择「杠杆合约」，切换做多或做空，选择 1× 至 30× 的整数倍数，输入保证金后按市价开仓。在「合约」持仓表中可平掉 25%、50% 或全部仓位。
- 每笔合约逐仓结算。保证金 1,000 U、杠杆 10× 时，开仓价值为 10,000 U，开仓费为 10 U。若价格上涨 1%，多仓浮盈 100 U，空仓浮亏 100 U。平仓另收平仓成交额的 0.1%。
- 仓位权益降至原始开仓价值的 0.5% 时强平，按每分钟收盘价和实际现货成交价检查。单笔亏损最多为该笔保证金加已扣开仓费。合约使用最新价结算，未模拟资金费率及合约滑点。
- 在舆论广场选择币种和看涨、看跌方向。NPC 按标签响应，正文供自己记录判断。60 个游戏分钟后结算预测。
- 页面隐藏时市场暂停。存档保存在本机浏览器，移动文件、更换浏览器或切换版本前，建议在设置中导出 JSON 备份。
- 旧存档会保留原余额、持仓和粉丝，沿用旧本金计算收益。体验新开局时，可先导出旧存档，再选择「设置 → 重新开局」。

所有行情、交易及新闻均为模拟内容。游戏不接入真实交易所。

## 借贷与强制还款

可借额度为净资产的 80% 减去当前未还本息，最低为零。净资产由现金、现货市值、逐仓保证金和合约浮盈亏相加，再扣除所有借款本息。借款本身不会带来利润、增加授信或触发资产成就。

首次借款可选 6、24、72 个游戏小时，按 0.5% 游戏日息逐分钟计单利。追加借款沿用原到期时间。提前还款先付已产生的利息，再冲抵本金。以 80,000 U 借满 6 小时为例，到期应还 80,100 U。

- 到期先检查现金总额。如果现金足够但部分冻结，必要时撤销买单释放现金。
- 现金不足则立即撤掉全部挂单，平掉全部多仓与空仓，卖出所有现货，再扣本息。现货按盘口逐档成交，超出模拟盘口深度的尾单按最末档买价清算。
- 清仓后仍不足偿还，现金余额可以为负，欠款已计入该余额，不会重复扣款。账户无法继续借款或开仓，可从设置中重新开局。

## 原型事件

舆论广场提供原型事件筛选。32 组事件各有两种可能后续，原型近期 20 次不重复。新闻标题、行情反应、事件顺序和结局均为游戏推演。新开局从平台危机、政坛发币和地缘冲突中随机选一项。

题材参考包括[美国司法部的交易所创始人起诉公告](https://www.justice.gov/archives/opa/pr/ftx-founder-indicted-fraud-money-laundering-and-campaign-finance-offenses)、[路透社的迷因币报道](https://www.reuters.com/technology/trumps-new-crypto-token-jumps-ahead-his-inauguration-2025-01-20/)、[美方行动简报](https://media.defense.gov/2026/Apr/06/2003907108/-1/-1/1/OPERATION-EPIC-FURY-FACT-SHEET-APRIL-6-2026.PDF)和[美国证交会的比特币现货产品声明](https://www.sec.gov/newsroom/speeches-statements/gensler-statement-spot-bitcoin-011023)。

## 开发与测试

在仓库根目录运行以下命令。构建和压力测试只使用 Node.js 内置模块，当前版本在 Node.js 24 上验证。

```sh
node work/build.cjs
node work/stress.cjs
node work/credit-test.cjs
git diff --exit-code -- outputs/Tidal.html
```

最后一条命令用于检查已提交的成品与源码是否一致。更新游戏时，重新构建并将源码和成品一起提交。

安装 Playwright 并准备本机 Chrome 或 Edge 后，可以运行对应浏览器的交易、舆论和存档测试。

```sh
npm install --no-save --package-lock=false playwright
node work/test.cjs
node work/test.cjs msedge
node work/contracts.cjs
node work/contracts.cjs msedge
node work/credit-browser.cjs
node work/credit-browser.cjs msedge
```

## 文件与分支

| 路径 | 内容 |
| --- | --- |
| `work/engine.js` | 市场、交易撮合、新闻、NPC 和目标 |
| `work/page.html`、`work/*.css` | 页面结构和样式 |
| `work/ui.js`、`work/chart.js`、`work/social.js` | 行情、图表与舆论界面 |
| `work/events.js` | 原型事件、后续发展与币种影响范围 |
| `work/loans.js`、`work/credit-ui.js` | 借贷结算、额度计算、还款和账单 |
| `work/main.js` | 游戏时钟、操作和存档 |
| `work/*.cjs` | 构建、压力测试和浏览器测试 |
| `outputs/Tidal.html` | 可直接运行的单文件成品 |

`main` 保存稳定版本，`develop` 用于开发。要单独查看初版，可执行 `git worktree add --detach ../Crypto-Simulator-v1.0.0 v1.0.0`。版本管理不包含玩家存档。
