// Fictional scenarios inspired by public events. The second report can reverse or extend the shock.
// Scope, direction, strength, opening headline, relief headline, adverse headline.
const scenarios=[
 ['平台危机','market',-1,2.2,'美国检方起诉星港交易所创始人，指控其挪用客户资产','星港移交客户储备，独立托管人开放首批提现','星港申请破产保护，多家基金披露资金被困'],
 ['政坛发币','meme',1,2.5,'美国候任总统宣布发行个人迷因币，投机资金涌入同类代币','新币登上多家交易平台，迷因板块成交额再创新高','团队持仓过度集中引发抛售，迷因板块急跌'],
 ['地缘冲突','market',-1,2.7,'美国宣布袭击伊朗境内目标，油价急升，风险资金撤离','多方宣布启动紧急停火磋商，避险情绪缓和','伊朗宣布反击，海峡航运受阻，杠杆资金加速撤离'],
 ['基金审批','btc',1,1.9,'美国批准首批比特币现货交易所交易产品，机构资金准备入场','新基金首日净申购超预期，托管机构增持 BTC','老基金赎回压力盖过新增需求，利好兑现'],
 ['稳定币危机','market',-1,2.4,'算法稳定币跌破锚定价，关联基金被迫出售储备资产','外部资金接管抵押池，稳定币逐步恢复兑换','套利机制失灵，关联代币增发导致挤兑加剧'],
 ['银行风波','market',-1,2.1,'一家科技银行被监管接管，稳定币发行方披露大额存款受困','银行存款获全额保障，稳定币发行方恢复赎回','清算银行下调转账上限，交易平台出现美元溢价'],
 ['矿业政策','btc',-1,1.65,'多个矿业大省下达停机令，BTC 全网算力短时下降','海外矿场承接迁移设备，算力恢复速度超过预期','大批矿机等待通关，矿工出售库存支付运费'],
 ['上市公司','btc',1,1.75,'大型软件公司宣布发行可转债筹钱增持 BTC','债券获超额认购，公司披露第二批买入记录','股东质疑加杠杆囤币，董事会暂缓追加投资'],
 ['司法拍卖','btc',-1,1.6,'欧洲某国将查扣的数万枚 BTC 转往交易平台','大宗交易商场外承接抛盘，卖压消退','政府钱包再度转账，买盘深度快速下降'],
 ['破产清偿','btc',-1,1.7,'停业多年的交易所开始向早期债权人偿还 BTC','多数债权人选择冷钱包持有，实际抛压有限','债权人集中卖出变现，现货成交量激增'],
 ['链上安全','eth',-1,2.3,'大型交易平台的 ETH 冷钱包遭遇异常转账，用户集中提款','同行紧急拆借 ETH，平台恢复全部提现','调查发现多签服务也受波及，其他平台暂停转账'],
 ['网络升级','eth',1,1.65,'以太坊完成共识机制切换，网络能耗大幅降低','区块确认稳定，机构质押服务重新开放','分叉资产遭集中抛售，市场出现利好兑现'],
 ['质押解锁','eth',-1,1.45,'以太坊升级开放质押提款，验证者排队退出','新增质押量超过提款量，流通供应继续收紧','头部质押商开始清退，赎回队列延长'],
 ['公链故障','sol',-1,2.1,'Solana 出块中断，多家平台暂停 SOL 充提','验证者完成重启，交易平台分批恢复充提','重启后再次出现交易拥堵，应用方推迟上线'],
 ['名人效应','meme',1,1.9,'科技富豪将社交平台标志换成柴犬图案，DOGE 热度冲顶','旗下零售网站测试狗狗币支付，社区交易激增','社交平台恢复原标志，短线资金离场'],
 ['监管判决','xrp',1,2.05,'美国法院对部分 XRP 二级市场交易作出有利裁定','主流交易所宣布重新开放 XRP 交易对','监管方寻求上诉，多家机构暂缓上线 XRP'],
 ['法币试验','btc',1,1.7,'中美洲某国议会通过比特币支付法案，计划上线国家钱包','首批商户接入国家钱包，旅游区率先试点','国家钱包上线首日宕机，部分商户拒绝接入'],
 ['央行决议','market',-1,1.8,'美联储意外上调利率，全球高风险资产同步回调','记者会上释放暂停加息信号，美元涨势回落','最新利率预测暗示还将加息，资金转入短债'],
 ['货币宽松','market',1,1.9,'美联储提前启动降息，市场流动性预期升温','就业数据保持稳定，投资者加仓风险资产','失业率意外跳升，市场转向衰退担忧'],
 ['汇率冲击','market',-1,2.15,'日本央行加息，日元套息交易平仓波及加密市场','央行安抚市场，外汇波动回落','杠杆基金继续削减敞口，亚洲市场出现连环清算'],
 ['金融传染','alts',-1,2.25,'大型加密对冲基金未能满足追缴保证金要求，债权人准备清算','收购方接手主要债务，借贷平台恢复部分提款','多家借贷平台确认坏账，低流动性代币遭抛售'],
 ['机构入场','eth',1,1.7,'现货 ETH 基金获准上市，券商向客户开放认购','首周净流入超过发行方目标，ETH 需求回升','申购量低于预期，做市商解除提前建立的对冲头寸'],
 ['储备政策','btc',1,2.25,'美国总统签署建立战略比特币储备的行政令','财政部门研究额外收购方案，长期资金增加配置','官方表示暂以现有罚没资产为主，新增买盘预期落空'],
 ['谣言冲击','btc',1,1.65,'监管机构社交账号突然发布 BTC 基金获批消息，市场抢跑','监管机构正式公布批准文件，消息得到证实','监管机构澄清账号遭冒用，撤回错误公告'],
 ['行业执法','market',-1,1.95,'全球大型交易平台因合规调查面临巨额罚款，掌门人宣布辞职','新管理团队接手运营，平台保留客户服务','多个司法辖区追加调查，机构资金加速流出'],
 ['技术事故','alts',-1,2.35,'跨链桥抵押资产出现缺口，数条链上的映射代币脱锚','白帽团队协助追回大部分资产，桥接限额逐步恢复','项目方暂停赎回，流动性提供者撤资'],
 ['名人直播','meme',1,2.1,'知名企业家将在电视直播中谈及狗狗币，投机交易升温','直播宣布社区赞助计划，用户涌入打赏应用','直播中的调侃引发失望，热门迷因币遭抛售'],
 ['支付政策','btc',-1,1.6,'电动车制造商因能耗争议暂停接受比特币付款','公司宣布评估可再生能源矿场，保留恢复支付的可能','更多零售商跟进暂停支付试点，市场预期降温'],
 ['关税冲击','market',-1,2.15,'美国宣布新一轮大范围加征关税计划，周末加密市场先行下跌','主要贸易伙伴启动谈判，部分关税延期实施','多国宣布反制措施，波动率进一步升高'],
 ['中东局势','market',-1,2.15,'伊朗向以色列发射大批无人机，交易平台多仓集中止损','外交渠道恢复沟通，主要机场陆续重开','冲突范围扩大，多国提升航运风险等级'],
 ['供应变化','btc',1,1.55,'比特币区块奖励再次减半，矿工日均新增供应下降','矿池库存持续下降，长期持有者继续吸纳筹码','高成本矿工开始出售储备，短期供应反增'],
 ['政策转向','alts',1,1.8,'美国众议院通过数字资产市场结构法案，中小项目迎来合规预期','跨党派协商取得进展，多家机构重启上币审查','参议院审议延期，投机资金撤离中小市值代币']
];
const baskets={market:[],btc:[0],eth:[1],sol:[2],meme:[5,7],alts:[2,3,6,7],xrp:[4]};
const scopeNames={market:'全市场',btc:'BTC',eth:'ETH',sol:'SOL',meme:'DOGE / MOON',alts:'中小市值板块',xrp:'XRP'};
function exposure(e,i){
 if(e.scenario===undefined)return e.i===i?1:e.i===-1?.64:0;
 const scope=scenarios[e.scenario][1];
 if(scope==='market')return [.54,.62,.68,.78,.64,.78,.76,.83][i];
 return baskets[scope].includes(i)?1:scope==='btc'?.32:scope==='eth'?.18:.05
}
function scenarioNews(id,stage=0){
 const [category,scope,dir,strength,start,up,down]=scenarios[id],group=baskets[scope];
 const power=stage?strength*(.45+rand()*.32):strength;
 news(group.length===1?group[0]:-1,stage?stage>0?up:down:start,stage||dir,power,s.t,stage?'事件追踪':category);
 const item=s.news[0];item.scenario=id;item.stage=stage;
 if(!stage){
  item.follow=s.t+25+Math.floor(rand()*30);
  s.recentScenarios=[id,...s.recentScenarios.filter(k=>k!==id)].slice(0,20)
 }
}
function scenarioTick(){
 for(const e of s.events.slice()){
  if(e.follow===s.t){
   e.duration=s.t-e.t;scenarioNews(e.scenario,rand()<.5?1:-1)
  }
 }
 if(s.t>=s.nextScenario){
  const pool=scenarios.map((_,i)=>i).filter(i=>!s.recentScenarios.includes(i));
  scenarioNews(pick(pool));s.nextScenario=s.t+110+Math.floor(rand()*130)
 }
}
function newsScope(n){return n.scenario===undefined?n.i<0?'全市场':coins[n.i][0]:scopeNames[scenarios[n.scenario][1]]}
function newsCategory(n){return n.scenario===undefined?n.kind:'模拟 · '+n.kind}
function validNews(n){
 if(!Number.isInteger(n.i)||n.i< -1||n.i>=coins.length||typeof n.title!=='string'||![1,-1].includes(n.dir)||![n.t,n.duration,n.power,n.story].every(Number.isFinite))return false;
 if(n.scenario===undefined)return (n.kind==='后续报道'||stories.some(row=>row[0]===n.kind))&&n.follow===undefined;
 if(!Number.isInteger(n.scenario)||!scenarios[n.scenario]||![0,1,-1].includes(n.stage))return false;
 return n.stage?n.kind==='事件追踪'&&n.follow===undefined:n.kind===scenarios[n.scenario][0]&&Number.isSafeInteger(n.follow)
}
