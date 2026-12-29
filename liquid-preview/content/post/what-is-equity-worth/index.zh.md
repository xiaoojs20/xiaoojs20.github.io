---
title: "公司给的 40 万期权，值多少钱？"
description: "固定年薪少拿 6 万元，换一万份期权，要到哪一天、以什么价格卖出，才能补回少拿的工资？"
slug: what-is-equity-worth
date: "2026-12-29T21:06:00+08:00"
written: "2026.12"
note: true
unnumberedToc: true
hidden: true
share: false
license: false
---

假设有两份工作摆在我面前。一家给 42 万年薪，另一家给 36 万，外加「价值 40 万元的期权」，分四年给完。

把 40 万除以四，加上 36 万，第二家的年包就有 46 万。每年多挣 4 万，万一公司上市了，还能赚一笔。

换个问法，我就有点犹豫了。

**如果第二家也给我 42 万年薪，条件是我得连续四年，每个月从工资里拿出 5,000 元，换它的期权，我愿意吗？**

假设工资分 12 个月等额发，先不考虑税费，两种说法下每个月留给我的都是 3 万元，期权也一样多。可一旦要从自己的银行卡里往外转钱，我就很想知道，花这笔钱究竟买到了什么。

## 40 万是怎么算出来的？

假设问完 HR，拿到了三个数字。公司给我 1 万份期权，每份能买一股，行权价 10 元。最近一轮融资，投资人买入的价格是每股 40 元。

原来 40 万是这么来的。把 1 万股乘以 40 元，正好 40 万。

可公司给我的，是将来以每股 10 元买入的权利。假如四年后我能把这 1 万股全卖给别人，对方也肯出 40 元，我得先从卖股票的 40 万里扣掉 10 万行权款。还剩 30 万。

再减去四年少拿的 24 万工资，**绕了一圈，我比去第一家公司多赚了 6 万元。**

要是公司给的是 1 万份免费授予、每份交付一股的限制性股票单位（RSU），同样卖 40 元，我就能多留下那 10 万元。两份合同上都可以写「1 万份」，差别藏在取得这一股要付多少钱。

<figure style="margin:1.6em auto;width:100%;max-width:610px">
<svg class="ev-svg" id="eq-payoff" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 370" role="img" aria-labelledby="eq-payoff-title eq-payoff-desc" width="540" style="width:100%;height:auto;display:block">
<title id="eq-payoff-title">一万股免费 RSU 和一万份期权的税前收益</title>
<desc id="eq-payoff-desc">行权价为 10 元。股价 34 元时，期权收益达到四年少拿的 24 万元工资。股价 40 元时，RSU 和期权的税前收益分别为 40 万和 30 万元。</desc>
<style>
svg.ev-svg#eq-payoff{color:var(--card-text-color-main,currentColor);--tone:color-mix(in srgb,var(--accent-color,currentColor) 42%,#009e89)}
svg.ev-svg#eq-payoff text{fill:currentColor;font:500 20px system-ui,sans-serif;font-variant-numeric:tabular-nums}
svg.ev-svg#eq-payoff .strong{font-weight:700}
svg.ev-svg#eq-payoff .tone{fill:var(--tone,currentColor);font-weight:700}
svg.ev-svg#eq-payoff .grid{fill:none;stroke:currentColor;stroke-opacity:.14}
svg.ev-svg#eq-payoff .stock{fill:none;stroke:var(--tone,currentColor);stroke-width:4}
svg.ev-svg#eq-payoff .opt{fill:none;stroke:currentColor;stroke-width:3.5;stroke-dasharray:9 4}
</style>
<g transform="translate(0 4)">
<path d="M54 19H93" class="stock"/><text x="101" y="26">RSU</text>
<path d="M185 19H224" class="opt"/><text x="232" y="26">期权</text>
<text x="524" y="26" text-anchor="end">税前收益 / 万元</text>
</g>
<path class="grid" d="M54 76H454M54 132H454M54 188H454M54 244H454M54 300H454"/>
<g text-anchor="end">
<text x="43" y="306">0</text>
<text x="43" y="250">10</text>
<text x="43" y="194">20</text>
<text x="43" y="138">30</text>
<text x="43" y="82">40</text>
</g>
<path d="M54 300V76M54 300H454" fill="none" stroke="currentColor" opacity=".5"/>
<path d="M54 300L454 76" class="stock"/>
<path d="M54 300H154L454 132" class="opt"/>
<path d="M54 165.6H394V300" fill="none" stroke="currentColor" stroke-dasharray="3 5" stroke-width="1.7"/>
<circle cx="394" cy="165.6" r="6" fill="currentColor"/>
<text x="60" y="155" class="strong">少拿的工资 24 万</text>
<circle cx="454" cy="76" r="5" fill="var(--tone,currentColor)"/><text x="464" y="82" class="tone">40 万</text>
<circle cx="454" cy="132" r="5" fill="currentColor"/><text x="464" y="138" class="strong">30 万</text>
<g text-anchor="middle">
<text x="54" y="326">0</text>
<text x="154" y="326">10</text>
<text x="254" y="326">20</text>
<text x="354" y="326">30</text>
<text x="394" y="326" class="strong">34</text>
<text x="454" y="326">40</text>
<text x="270" y="361">每股实际卖价 / 元</text>
</g>
</svg>
</figure>

图里假设两种激励都已全部归属，能在同一天取得股票并卖出。期权没有正价差时选择不行权。下文比较的都是税前金额，先忽略交易费用、资金的时间价值和两份工作在其他待遇上的差异。

我最关心的是图里的 **34 元**。每股花 10 元买，卖 34 元，赚 24 元。一万股赚的 24 万元，刚好抵掉四年的工资差额。

假如每股只能卖 30 元，期权依然帮我赚了 20 万元，但我四年的总收入反而少了 4 万元。这个例子里，「期权赚没赚钱」和「选这份工作划不划算」，有两个不同的答案。

当然，期权在到期前还有等一等的价值。图里算的是按某个价格立刻兑现能拿多少钱。真遇到一份写着「40 万期权」的 Offer，我会先问清这笔报价用的是标的股票总价、扣过行权款的价差，还是公司用模型算出来的期权公允价值。

## 如果只干两年呢？

我觉得，找工作时最容易高估的一件事，是自己愿意在一家还没去过的公司待多久。

假设这 1 万份期权从入职起算，每满一年就有一批正式归我，这叫「归属」。第一种安排每年给四分之一。第二种第一年给一成，第二年给两成，后面两年再给三成和四成。离职时没归属的部分全部取消。

<figure style="margin:1.6em auto;width:100%;max-width:610px">
<svg class="ev-svg" id="eq-vesting" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 329" role="img" aria-labelledby="eq-vesting-title eq-vesting-desc" width="540" style="width:100%;height:auto;display:block">
<title id="eq-vesting-title">两种归属方式下，离职时累计归属的期权份数</title>
<desc id="eq-vesting-desc">每年均分时，满两年已有 5,000 份。按一二三四成分配时，满两年只有 3,000 份。两者到第四年都是 10,000 份。</desc>
<style>
svg.ev-svg#eq-vesting{color:var(--card-text-color-main,currentColor);--tone:color-mix(in srgb,var(--accent-color,currentColor) 42%,#009e89)}
svg.ev-svg#eq-vesting text{fill:currentColor;font:500 20px system-ui,sans-serif;font-variant-numeric:tabular-nums}
svg.ev-svg#eq-vesting .strong{font-weight:700}
svg.ev-svg#eq-vesting .tone{fill:var(--tone,currentColor);font-weight:700}
svg.ev-svg#eq-vesting .grid{fill:none;stroke:currentColor;stroke-opacity:.14}
svg.ev-svg#eq-vesting .even{fill:var(--tone,currentColor)}
svg.ev-svg#eq-vesting .late{fill:currentColor;fill-opacity:.52}
</style>
<rect x="14" y="8" width="21" height="16" rx="3" class="even"/><text x="44" y="24">每年 25%</text>
<rect x="232" y="8" width="21" height="16" rx="3" class="late"/><text x="262" y="24">10% / 20% / 30% / 40%</text>
<rect x="0" y="111" width="540" height="68" rx="8" fill="var(--tone,currentColor)" fill-opacity=".08"/>
<g transform="translate(0 43)">
<text x="14" y="35">满 1 年</text>
<rect x="87" y="7" width="87.50000000000001" height="18" rx="3" class="even"/><text x="184.5" y="23" class="tone">2,500</text>
<rect x="87" y="35" width="35" height="18" rx="3" class="late"/><text x="132" y="51">1,000</text>
</g>
<g transform="translate(0 113)">
<text x="14" y="35" class="strong">满 2 年</text>
<rect x="87" y="7" width="175.00000000000003" height="18" rx="3" class="even"/><text x="272" y="23" class="tone">5,000</text>
<rect x="87" y="35" width="105.00000000000001" height="18" rx="3" class="late"/><text x="202" y="51">3,000</text>
</g>
<g transform="translate(0 183)">
<text x="14" y="35">满 3 年</text>
<rect x="87" y="7" width="262.5" height="18" rx="3" class="even"/><text x="359.5" y="23" class="tone">7,500</text>
<rect x="87" y="35" width="210.00000000000003" height="18" rx="3" class="late"/><text x="307" y="51">6,000</text>
</g>
<g transform="translate(0 253)">
<text x="14" y="35">满 4 年</text>
<rect x="87" y="7" width="350.00000000000006" height="18" rx="3" class="even"/><text x="447.00000000000006" y="23" class="tone">10,000</text>
<rect x="87" y="35" width="350.00000000000006" height="18" rx="3" class="late"/><text x="447.00000000000006" y="51">10,000</text>
</g>
<path class="grid" d="M87 42V314"/>
</svg>
</figure>

图里画的是，如果我刚过入职周年就离职，手里能留下多少份期权。

工作满两年，我少拿了 12 万元工资。按第一种安排，有 5,000 份期权，每股赚 24 元就够了，卖价依然是 34 元。

换成第二种安排，我手里只剩 3,000 份。每股得赚 40 元才能补回来，再加上 10 元行权价，**卖价得达到 50 元**。就算真有人愿意按上一轮的 40 元接手，我也还差 3 万元。

按第一种安排，在 40 元卖掉 5,000 股，扣掉行权款，再扣掉工资差额，我还能多赚 3 万元。同一家公司，同样的股价，同样的授予总额，换一张归属时间表，足以改变我对两份工作的排序。

而且，干满两年也未必就能拿到计划里写的数量。[金山办公的一份公告](https://star.sse.com.cn/disclosure/listedinfo/announcement/c/new/2025-10-28/688111_20251028_MS5Z.pdf#page=10)披露，2025 年 4 月处理的一批限制性股票中，两人离职，1,530 股作废。另外四个人因考核不达标，当期对应的 10,880 股也全部作废。

## 离职那天，谁给谁打钱？

接着算第二种安排。工作两年后我准备离职，3,000 份期权已经归属。假设公司还没上市，眼下也没有回购计划。

我以为接下来的问题是公司什么时候把钱打给我。翻开协议，却可能发现，先要打钱的人是我。

比如 [Quanterix 公开的一份期权协议](https://www.sec.gov/Archives/edgar/data/1503274/000162828025058532/ex992-formofstockoptionagr.htm)约定，一般离职情形下，已经归属且可以行权的期权，行权期限截至离职后三个月或原到期日，以较早者为准。各家的约定会不同。

如果我的合同也这样写，要把这 3,000 份全行权，就得在期限内拿出 3 万元。交了钱，手里多了 3,000 股暂时卖不出去的股票。不交，过了期限，这批期权可能就失效了。

还得问财务一句，行权时要不要缴税？按中国大陆的[非上市公司股权激励税收规定](https://fgk.chinatax.gov.cn/zcfgk/c102416/c5203666/content.html)，符合条件并完成备案的方案，可以递延至转让股权时纳税。如果不符合递延条件，低于公平市场价取得股权的差额，可能在取得股权时就要按工资薪金所得计税。股票还没卖，现金已经得备好。

这时候，手上有多少存款，居然也会影响过去两年的劳动报酬最后能留下多少。

## 投资人肯出 40 元，谁肯买我手里的股票？

假设同事跟我说，公司刚融了一大笔钱，每股 40 元是投资人真金白银投出来的，总该靠得住吧？

我会想看看，投资人花 40 元买到的那一股，和我花 10 元行权拿到的那一股，分别能分多少钱。

在一些有风险投资的公司里，投资人拿到的是[带有清算优先权的优先股](https://www.cooleygo.com/glossary/preferred-stock/)。假设投资人投了 5 亿元，合同约定出售公司时可以优先收回一倍投资款。几年后公司被收购，清偿债务、扣完费用，可分给股东的钱只剩 4 亿元。假设这笔交易触发了优先权，投资人选择优先受偿，也没有其他优先权人，这 4 亿元就可能全部分给投资人。

新闻上会写这家公司成功被收购了。员工手里的普通股，可能一分钱也分不到。

所以，听完最新一轮融资的故事，我更想听另一个故事。**上一个和我差不多级别、已经离职的员工，最后把股票卖给了谁？卖了多少股？一股多少钱？**

如果公司还没有人成功卖过，也可以理解。至少我知道，这个价格暂时只能写在估算里。

## 都叫发股票，钱从哪儿来？

查了几家公司的公开文件后，我发现，就连「一股」这个单位都值得多问一句。

[阿里巴巴 2026 财年年报](https://www.sec.gov/Archives/edgar/data/1577552/000119312526274928/d133513dex991.pdf#page=121)里，2024 年激励计划下披露的 RSU 购买价为零，每份归属后对应一股普通股。可美股行情软件里 BABA 的报价单位是美国存托股（ADS），一份对应八股普通股。拿到 800 份这样的 RSU，查美股报价算钱，乘数应该是 100。

再看其他几种安排，同样写在薪酬单上，钱的来路各不相同。

| 公司给的是什么 | 我会接着问什么 |
| --- | --- |
| 实股或持股平台份额 | 股东名册上是谁？我还要出资多少？离职时按什么价格退出？ |
| 限制性股票 | 先出钱拿股再等解禁，还是达到条件后才分批认购？ |
| 绩效股票单位（PSU） | 写的是目标数量，业绩不达标时还能拿几股？ |
| 股票增值权（SAR） | 从哪个价格开始算涨幅？用现金还是股票结算？ |
| 员工购股计划（ESPP） | 工资里扣多少钱？按哪一天的价格打折？买完能否卖出？ |
| 虚拟股、项目分红 | 根据股价、公司利润还是项目收益算钱？离开岗位后怎么结算？ |

例如，[上交所对科创板两类限制性股票的区分](https://www.sse.com.cn/lawandrules/guide/stock/kcbxxpljg/c/c_20250826_10789720.shtml)，就涉及员工何时真正取得股票。[美光科技 2025 财年披露的购股计划](https://www.sec.gov/Archives/edgar/data/723125/000072312525000028/R25.htm)允许符合条件的员工拿工资购股，按六个月认购期首尾两个交易日中较低的股价打八五折。算待遇时，员工自己掏的那部分钱当然不能再算一遍收入。

还有些单位根本不用买。[华为在一次公开访谈中介绍过的 TUP](https://www.huawei.com/jp/facts/voices-of-huawei/jiang_xishengs_interview_with_dagens_nyheter)，员工获得时间单位无需出资，可以参与分红，单位期限为五年。把这样的单位数直接当成能永久持有的普通股股数，往后算十年、二十年的分红，就算远了。

## 每个月的 5,000 元

回到最开始的两份工作。

我能想到一个很好的理由去第二家公司。假如我是一名工程师，花四年做出一款产品，后来它卖了十年，我当然希望自己离开公司以后，还能分享这款产品给公司带来的收益。对一个刚开始工作、手上没多少本金的人来说，靠自己的劳动换到一点所有权，是件很有吸引力的事。

让我犹豫的也恰恰是这四年。公司顺利的时候，工资涨，奖金多，股票也值钱。公司不顺利的时候，工作可能保不住，想卖股票却找不到买家。偏偏这个时候，协议还可能要求我赶紧决定，要不要动用存款去行权。

所以我会把那两份 Offer 放到一边，想象一下发工资的那天。

**如果这个月多到账 5,000 元，我会主动拿它去买这家公司的期权吗？**

如果答案是愿意，我还想知道，等我已经在这家公司上了两年班，知道产品卖得怎么样，见过一次绩效考核，也见过几位同事离职以后，我还会不会愿意。
