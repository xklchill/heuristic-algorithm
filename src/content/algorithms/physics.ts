import type { Algorithm } from "../types";

export const physicsAlgorithms: Algorithm[] = [
{
  "id": "harmony",
  "name": "和声搜索",
  "nameEn": "Harmony Search",
  "summary": "把已有好解存在和声记忆里。新和声的每一维大多从记忆中抽取，并以音高微调做小扰动，优于最差记忆才替换。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "和声搜索",
    "HS",
    "harmony search",
    "和声记忆"
  ],
  "principle": [
    {
      "title": "和声记忆里的即兴",
      "paragraphs": [
        "和声搜索不沿一条轨迹爬山，而是维护一份规模为 HMS 的和声记忆，每个成员都是已经评价过的完整解。每一代即兴一首新和声：对每一个决策变量，以概率 HMCR 从记忆中随机挑选一个已有取值，否则在搜索盒里均匀重抽。记忆考虑率高时，新解几乎由旧解的分量拼成。",
        "若这一维来自记忆，再以概率 PAR 做音高微调，加上区间 [-bw, bw] 上的均匀扰动。新和声一旦优于记忆中最差的成员，就替换它。记忆因此只保留到目前为止见过的较好和声，替换规则是确定性的优胜劣汰。"
      ],
      "formula": {
        "tex": "bw(t)=bw_{\\max}\\exp\\left(\\ln\\frac{bw_{\\min}}{bw_{\\max}}\\cdot\\frac{t}{T}\\right)",
        "caption": "带宽按指数从 bw_max 收到 bw_min。2001 年原文用固定带宽，指数收缩来自后来的改进和声搜索，便于后期微调。"
      }
    },
    {
      "title": "三个概率各自管一件事",
      "paragraphs": [
        "HMCR 管「用不用记忆」。它太低，算法退化为随机抽样；它等于 1，则永远不引入记忆外的新数值，只能靠音高微调离开已有坐标。PAR 管「记忆值要不要拧一下」。PAR 很高而带宽又大时，从记忆取来的值立刻被破坏。",
        "示例把 HMCR 固定为 0.9，PAR 固定为 0.3。带宽从搜索区间宽度的两成按指数收到 1e-4。前期音高微调能跨过碗的一侧，后期只在记忆值附近做细调。越界坐标截回 [lo, hi]。"
      ]
    },
    {
      "title": "二维球面上的记忆",
      "paragraphs": [
        "记忆里放 16 个均匀随机点，共即兴 250 首。每一首都按上面的 HMCR、PAR 和当前带宽逐维生成，只在优于当前最差记忆时写入。球函数没有局部最优，收缩带宽会把记忆逐步挤向原点。输出的是记忆中的最小平方和。"
      ]
    }
  ],
  "pros": [
    "每个分量独立抽样，约束可以按维处理，不必设计交叉算子。",
    "记忆直接保存完整解，替换规则只看最差成员，实现很短。",
    "HMCR、PAR 和带宽各对应一种行为，调参时知道在动哪一段。"
  ],
  "cons": [
    "固定的 PAR 配上过大的带宽，会把已经很好的分量推离当前位置。",
    "变量强相关时，按维从不同记忆成员拼解，容易拆开原本配套的坐标。"
  ],
  "pitfalls": [
    {
      "title": "带宽不收缩",
      "detail": "固定大带宽时，后期音高微调的幅度一直大于碗的尺度，记忆在最优点附近来回跳，最小值得不到稳定下降。"
    },
    {
      "title": "HMCR 设成 1",
      "detail": "新和声的每个数都来自已有记忆。若初始记忆没有覆盖到原点附近的数值，只能靠越来越小的音高微调慢慢挪，代数要多得多。"
    }
  ],
  "knobs": [
    {
      "name": "HMCR",
      "hint": "0.9 表示九成维度从记忆取值。降到 0.7 以下，随机重抽会主导，记忆的作用变弱。"
    },
    {
      "name": "PAR 与带宽",
      "hint": "PAR=0.3 只拧记忆值中的三成。带宽决定拧多远，应随迭代减小。"
    }
  ],
  "python": [
    {
      "filename": "harmony_search.py",
      "caption": "二维球函数。和声记忆 16 首，HMCR=0.9，PAR=0.3，带宽按指数收缩。优于最差记忆才替换。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(11)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nHMS, HMCR, PAR, T = 16, 0.9, 0.3, 250\nbw_max = (hi - lo) * 0.2\nbw_min = 1e-4\nmemory = rng.uniform(lo, hi, size=(HMS, dim))\nscores = np.array([f(x) for x in memory])\nfor t in range(T):\n    bw = bw_max * np.exp(np.log(bw_min / bw_max) * t / max(T - 1, 1))\n    harmony = np.empty(dim)\n    for d in range(dim):\n        if rng.random() < HMCR:\n            harmony[d] = memory[int(rng.integers(HMS)), d]\n            if rng.random() < PAR:\n                harmony[d] += rng.uniform(-bw, bw)\n        else:\n            harmony[d] = rng.uniform(lo, hi)\n    harmony = np.clip(harmony, lo, hi)\n    val = f(harmony)\n    worst = int(np.argmax(scores))\n    if val < scores[worst]:\n        memory[worst] = harmony\n        scores[worst] = val\nbest = float(scores.min())\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gravitational",
    "sine-cosine",
    "jaya"
  ],
  "sources": [
    "Geem, Z. W., Kim, J. H., Loganathan, G. V. A new heuristic optimization algorithm: harmony search. Simulation, 2001.",
    "Mahdavi, M., Fesanghary, M., Damangir, E. An improved harmony search algorithm for solving optimization problems. Applied Mathematics and Computation, 2007."
  ]
},
{
  "id": "gravitational",
  "name": "引力搜索",
  "nameEn": "Gravitational Search Algorithm",
  "summary": "质量随适应度变好而增大。每个个体受到较优个体的万有引力，加速度改速度，引力常数随时间指数衰减。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "引力搜索",
    "GSA",
    "gravitational search"
  ],
  "principle": [
    {
      "title": "质量、Kbest 和引力常数",
      "paragraphs": [
        "种群里每个点是一个有质量的物体。最小化时，质量按相对适应度计算：m 等于 (最差适应度减当前适应度) 除以 (最差减最好再加一个很小的数)，再归一化成 M，使全体质量和为 1。最好的个体最重，最差的个体质量为 0。",
        "时刻 t 只允许当前最好的 Kbest 个个体产生引力，Kbest 从全体线性降到 1。引力常数 G(t) 等于 G0 乘以 exp(-α t / T)。距离用欧氏范数。加速度里引力质量与惯性质量相同，M_i 在合力与 a=F/M 中相消；质量恰好为 0 时直接用相消后的式子，避免除以零。"
      ],
      "formula": {
        "tex": "G(t)=G_0\\exp(-\\alpha t/T),\\quad a_i=\\sum_{j\\in K_{\\mathrm{best}}}\\mathrm{rand}_j\\frac{G(t)M_j}{R_{ij}+\\varepsilon}(x_j-x_i)",
        "caption": "rand 按维独立取自 (0,1)。只对 Kbest 中除自己以外的个体求和。"
      }
    },
    {
      "title": "速度更新把惯性留成随机的一份",
      "paragraphs": [
        "速度先乘一个 (0,1) 上的随机数，再加上加速度；位置再加上新速度。随机系数让同样的受力走出不同的步长，也削弱上一步速度的记忆。搜索盒外的位置截回边界，速度的每个分量限制在盒宽以内，避免一次过大的加速度把后来的步长全部钉死在边界上。",
        "示例取论文里常用的 G0=100、α=20。指数衰减很快，真正的大步发生在前十几代；之后 G 接近 0，种群几乎停住。球函数是单峰，早期合力足够把重的个体拉向原点附近。"
      ]
    },
    {
      "title": "示例在二维球面上积分",
      "paragraphs": [
        "30 个物体随机放在 [-5, 5] 的正方形里，速度初值为 0，迭代 80 次。每一代重算质量、Kbest 和 G，再更新全部速度和位置。记录的是整个过程里出现过的最小平方和，包括尚未停住时路过的点。"
      ]
    }
  ],
  "pros": [
    "质量直接由适应度排名决定，不另设选择概率。",
    "Kbest 随时间减少，后期只剩最好的几个源在吸引，步子自然变小。",
    "引力常数的指数表有明确的物理刻度，G0 和 α 可以分开调。"
  ],
  "cons": [
    "α 沿用 20 时，后半程引力几乎消失，剩下的距离要靠前半程走完。",
    "距离很小时若不用 ε 保护，加速度会爆；质量相消之前直接除以 M_i 也会在最差个体上溢出。"
  ],
  "pitfalls": [
    {
      "title": "Kbest 始终等于全体",
      "detail": "差的个体一直参与吸引，种群会被两侧的拉力拖住，单峰问题上收敛变慢。论文让 Kbest 降到很少的几个。"
    },
    {
      "title": "速度不限制",
      "detail": "G0=100 时前几步加速度可以很大。速度一旦累积到远超盒宽，之后每一步都被边界截断，物体贴在墙上不再回来。"
    }
  ],
  "knobs": [
    {
      "name": "G0 与 α",
      "hint": "G0=100、α=20 是原文在标准测试函数上的常用组合。α 减小，引力衰减变慢。"
    },
    {
      "name": "Kbest 的终点",
      "hint": "从 N 线性降到 1。降得太快，多样性早没；不降，则差解一直施力。"
    }
  ],
  "python": [
    {
      "filename": "gravitational_search.py",
      "caption": "二维球函数上的 GSA。G0=100，α=20，Kbest 从全体降到 1，速度限制在盒宽内。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(12)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T = 30, 80\nG0, alpha, eps = 100.0, 20.0, 1e-12\nX = rng.uniform(lo, hi, size=(N, dim))\nV = np.zeros_like(X)\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nfor t in range(T):\n    worst = float(fit.max())\n    best_f = float(fit.min())\n    mass = (worst - fit) / (worst - best_f + eps)\n    M = mass / (mass.sum() + eps)\n    G = G0 * np.exp(-alpha * t / T)\n    kbest = max(1, int(round(N - (N - 1) * (t / max(T - 1, 1)))))\n    elite = np.argsort(fit)[:kbest]\n    acc = np.zeros_like(X)\n    for i in range(N):\n        for j in elite:\n            j = int(j)\n            if i == j:\n                continue\n            diff = X[j] - X[i]\n            dist = float(np.linalg.norm(diff))\n            acc[i] += rng.random(dim) * G * M[j] / (dist + eps) * diff\n    V = rng.random(size=V.shape) * V + acc\n    V = np.clip(V, lo - hi, hi - lo)\n    X = np.clip(X + V, lo, hi)\n    fit = np.array([f(x) for x in X])\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "black-hole",
    "electromagnetism",
    "multi-verse"
  ],
  "sources": [
    "Rashedi, E., Nezamabadi-pour, H., Saryazdi, S. GSA: a gravitational search algorithm. Information Sciences, 2009."
  ]
},
{
  "id": "imperialist",
  "name": "帝国主义竞争",
  "nameEn": "Imperialist Competitive Algorithm",
  "summary": "最好的若干国家当帝国主义者，殖民地沿帝国方向移动。殖民地若更强就政变；总代价高的帝国更可能失去殖民地。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous",
    "constrained"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "帝国主义竞争",
    "ICA",
    "imperialist competitive"
  ],
  "principle": [
    {
      "title": "帝国、殖民地和同化",
      "paragraphs": [
        "初始国家按代价排序，最好的 n_imp 个成为帝国主义者，其余是殖民地。殖民地按帝国主义者的相对权力分配：权力来自归一化代价，代价越低分到的殖民地越多。每个帝国内部，殖民地向自己的帝国主义者移动。",
        "移动写成 x 加上 U(0, β) 乘以 (帝国位置减殖民地位置)，β=2，每一维的随机系数独立。β 大于 1，殖民地可以越过帝国，落在帝国的另一侧。移动后若殖民地的代价更低，两者交换位置，这就是政变：帝国的代表换成更强的那个国家。示例沿直线移动，原文另外还有一个随机偏角。"
      ],
      "formula": {
        "tex": "x\\leftarrow x+U(0,\\beta)(x_{\\mathrm{imp}}-x),\\quad TC=f_{\\mathrm{imp}}+\\xi\\,\\overline{f}_{\\mathrm{col}}",
        "caption": "β=2。帝国总代价是帝国主义者自身代价加上 ξ 乘殖民地平均代价，ξ=0.1。"
      }
    },
    {
      "title": "帝国之间夺殖民地",
      "paragraphs": [
        "总代价越高，帝国越弱，本轮失去一块殖民地的概率越大。被夺的那块殖民地再按相对实力分配：总代价越低的帝国，接收它的概率越大。某国失去全部殖民地之后，这个帝国主义者自身也沦为殖民地，并入当前最强的帝国。",
        "因此帝国的个数会减少。搜索的后段往往只剩一两个帝国，殖民地都挤在最好的帝国主义者周围，同时 β=2 的过冲仍然允许它们落到帝国的另一侧，从而在球面上跨过原点。"
      ]
    },
    {
      "title": "示例的国家与参数",
      "paragraphs": [
        "36 个国家放在二维正方形里，其中 5 个初始帝国主义者，ξ=0.1，迭代 60 次。每轮先同化并允许政变，再做一次帝国竞争，最后清除没有殖民地的帝国。位置截回搜索盒。输出的是所有国家曾经达到的最小平方和。"
      ]
    }
  ],
  "pros": [
    "帝国结构把种群分成若干吸引中心，早期可以同时守住几块好区域。",
    "β=2 允许越过帝国，不要求步长小于两点距离。",
    "竞争使用总代价，殖民地很多但都很差的帝国留不下来。"
  ],
  "cons": [
    "ξ 过大时，帝国主义者本身很好、殖民地暂时很差的帝国会被过早拆掉。",
    "直线同化没有原文的偏角，殖民地只能落在与帝国的连线附近，相关变量上的侧向探索变少。"
  ],
  "pitfalls": [
    {
      "title": "每代重新按全局排序划分帝国",
      "detail": "那样殖民关系只存在一代，竞争和政变都失去对象。帝国成员要跨代保留，只在政变、夺殖民地和灭亡时改归属。"
    },
    {
      "title": "β 取在 0 和 1 之间",
      "detail": "殖民地永远落在自己和帝国之间，无法越过帝国。原文把 β 设为大于 1 的数，常用 2。"
    }
  ],
  "knobs": [
    {
      "name": "帝国主义者个数",
      "hint": "5 个左右。太多则每个帝国没有殖民地，同化无从发生；太少则一开始就只有一个吸引中心。"
    },
    {
      "name": "ξ",
      "hint": "0.1 让殖民地的平均代价只占帝国总代价的一小部分。更大时弱殖民地会拖垮强帝国。"
    }
  ],
  "python": [
    {
      "filename": "imperialist_competitive.py",
      "caption": "二维球函数。5 个帝国主义者，β=2，ξ=0.1。殖民地直线同化，弱帝国更可能失去殖民地。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(13)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, n_imp, beta, xi, iters = 36, 5, 2.0, 0.1, 60\nX = rng.uniform(lo, hi, size=(N, dim))\ncost = np.array([f(x) for x in X])\nbest = float(cost.min())\norder = np.argsort(cost)\nimp_idx = [int(v) for v in order[:n_imp]]\ncol_idx = [int(v) for v in order[n_imp:]]\nstrength = np.abs(cost[np.array(imp_idx)] - np.max(cost[np.array(imp_idx)]))\nstrength = strength / strength.sum() if float(strength.sum()) > 0 else np.ones(n_imp) / n_imp\nraw = strength * len(col_idx)\ncounts = np.floor(raw).astype(int)\nfrac_order = np.argsort(-(raw - counts))\nfor k in range(len(col_idx) - int(counts.sum())):\n    counts[int(frac_order[k % n_imp])] += 1\nrng.shuffle(col_idx)\nempires = {}\ncursor = 0\nfor k, imp in enumerate(imp_idx):\n    empires[imp] = col_idx[cursor:cursor + int(counts[k])]\n    cursor += int(counts[k])\nfor _ in range(iters):\n    for imp in list(empires.keys()):\n        for c in list(empires[imp]):\n            X[c] = np.clip(X[c] + rng.uniform(0.0, beta, size=dim) * (X[imp] - X[c]), lo, hi)\n            cost[c] = f(X[c])\n            if cost[c] < cost[imp]:\n                X[imp], X[c] = X[c].copy(), X[imp].copy()\n                cost[imp], cost[c] = cost[c], cost[imp]\n    imps = list(empires.keys())\n    if len(imps) >= 2:\n        tc = []\n        for imp in imps:\n            cols = empires[imp]\n            mean_c = float(np.mean(cost[cols])) if cols else float(cost[imp])\n            tc.append(float(cost[imp]) + xi * mean_c)\n        tc = np.asarray(tc, dtype=float)\n        owners = [k for k, imp in enumerate(imps) if len(empires[imp]) > 0]\n        if owners:\n            weak_w = tc[owners] - tc[owners].min() + 1e-12\n            weak_w = weak_w / weak_w.sum()\n            loser_slot = owners[int(rng.choice(len(owners), p=weak_w))]\n            loser = imps[loser_slot]\n            victim = empires[loser].pop(int(rng.integers(len(empires[loser]))))\n            receive = np.maximum(tc.max() - tc, 0.0)\n            receive[loser_slot] = 0.0\n            if float(receive.sum()) <= 0:\n                receive = np.ones(len(imps))\n                receive[loser_slot] = 0.0\n            receive = receive / receive.sum()\n            winner = imps[int(rng.choice(len(imps), p=receive))]\n            empires[winner].append(victim)\n        for imp in list(empires.keys()):\n            if len(empires[imp]) == 0 and len(empires) > 1:\n                empires.pop(imp)\n                host = min(empires.keys(), key=lambda key: cost[key])\n                empires[host].append(imp)\n    best = min(best, float(cost.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "tlbo",
    "symbiotic",
    "brain-storm"
  ],
  "sources": [
    "Atashpaz-Gargari, E., Lucas, C. Imperialist competitive algorithm: an algorithm for optimization inspired by imperialistic competition. IEEE Congress on Evolutionary Computation, 2007."
  ]
},
{
  "id": "tlbo",
  "name": "教与学优化",
  "nameEn": "Teaching-Learning-Based Optimization",
  "summary": "班级里最好的学员当教师，把其他人拉向教师与班级均值的差。学员再两两交流，各自走向两人中更好的那个。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous",
    "constrained"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "教与学优化",
    "TLBO",
    "teaching learning"
  ],
  "principle": [
    {
      "title": "教师阶段只用当前最好和班级均值",
      "paragraphs": [
        "种群是一个班级，唯一的教师是本代开始时适应度最好的学员，班级均值是全体位置的算术平均。每个学员的新位置等于自己加上一个随机向量乘以 (教师减 TF 乘均值)。TF 为 1 或 2，由 round(1+rand) 得到，两种取值等可能。",
        "TF=1 时，学员被拉向「教师减均值」；TF=2 时，均值的权重加倍，步子指向教师的另一侧，用来加大扰动。新位置更好才替换原学员。教师和均值在整个教师阶段保持为这一代开始时的值，避免边更新边把均值算乱。"
      ],
      "formula": {
        "tex": "x_{\\mathrm{new}}=x+r(x_{\\mathrm{teacher}}-T_F\\bar{x}),\\quad T_F\\in\\{1,2\\}",
        "caption": "r 的每个分量独立取自 (0,1)。没有学习率、没有惯性权重。"
      }
    },
    {
      "title": "学员阶段是成对的比较",
      "paragraphs": [
        "教师阶段结束后，每个学员 i 随机另选一名学员 j。若 i 目前更好，i 就沿着 i 减 j 的方向走一步；若 j 更好，i 就沿着 j 减 i 的方向走。步长仍是 (0,1) 上的随机向量。同样只有变得更好才接受。",
        "这一阶段没有教师参与，信息只在两名学员之间流动。算法除了种群规模和停机条件，没有需要标定的控制参数。TF 不是参数，它每步重新随机成 1 或 2。"
      ]
    },
    {
      "title": "示例的班级",
      "paragraphs": [
        "25 名学员均匀放在二维正方形里，教师阶段和学员阶段各做 40 轮。两阶段都把越界坐标截回搜索盒，并且只接受平方和下降的试探。输出的是全班出现过的最小平方和。",
        "球函数没有局部极小，教师会很快成为离原点最近的学员，均值则被其余学员拉在原点附近。TF 随机取 2 时，学员会被均值的加倍权重推过教师，从而有机会落到原点另一侧。"
      ]
    }
  ],
  "pros": [
    "没有算法自己的控制参数，种群规模就是主要设定。",
    "教师阶段利用全局最好和均值，学员阶段补上成对的局部移动。",
    "每一步都要求变好才接受，单峰曲面上单调改进。"
  ],
  "cons": [
    "教师是唯一的吸引信息，多峰时全班容易被早期最好的学员带走。",
    "均值被差学员拉偏时，教师阶段的方向会偏离最好点，前几代步子可能很大。"
  ],
  "pitfalls": [
    {
      "title": "把 TF 固定成 1",
      "detail": "算法仍能走，但少了 TF=2 时对均值的加倍偏移，和 Rao 的教师公式不一致，探索幅度变小。"
    },
    {
      "title": "教师阶段用了更新后的均值",
      "detail": "前面的学员一旦移动，均值就变了，后面的学员面对的是另一个老师信号。应在本代开始时算好均值和教师再统一使用。"
    }
  ],
  "knobs": [
    {
      "name": "班级规模",
      "hint": "25 在二维上够用。更大时均值更稳，每一代的评价次数也成倍增加。"
    },
    {
      "name": "停机代数",
      "hint": "没有温度或惯性可调。预算几乎全部体现在代数和种群的乘积上。"
    }
  ],
  "python": [
    {
      "filename": "tlbo.py",
      "caption": "二维球函数上的 TLBO。教师阶段 TF 随机取 1 或 2，学员阶段走向配对中更好的一方。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(14)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T = 25, 40\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nfor _ in range(T):\n    teacher = X[int(np.argmin(fit))].copy()\n    mean = X.mean(axis=0)\n    for i in range(N):\n        TF = int(rng.integers(1, 3))\n        trial = np.clip(X[i] + rng.random(dim) * (teacher - TF * mean), lo, hi)\n        val = f(trial)\n        if val < fit[i]:\n            X[i] = trial\n            fit[i] = val\n    for i in range(N):\n        j = int(rng.integers(N - 1))\n        if j >= i:\n            j += 1\n        step = (X[i] - X[j]) if fit[i] < fit[j] else (X[j] - X[i])\n        trial = np.clip(X[i] + rng.random(dim) * step, lo, hi)\n        val = f(trial)\n        if val < fit[i]:\n            X[i] = trial\n            fit[i] = val\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "jaya",
    "imperialist",
    "harmony"
  ],
  "sources": [
    "Rao, R. V., Savsani, V. J., Vakharia, D. P. Teaching–learning-based optimization: A novel method for constrained mechanical design optimization problems. Computer-Aided Design, 2011."
  ]
},
{
  "id": "fireworks",
  "name": "烟花算法",
  "nameEn": "Fireworks Algorithm",
  "summary": "好的烟花炸出更多、更密的火花，差的烟花炸得远而稀。另有少量高斯火花。下一代保留最好个体，其余按距离概率抽取。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "烟花算法",
    "FWA",
    "fireworks"
  ],
  "principle": [
    {
      "title": "火花个数和爆炸幅度",
      "paragraphs": [
        "每一代把当前种群看成烟花。设 y_max、y_min 是这一代里最差和最好的目标值。第 i 个烟花的火花数正比于它比最差者好多少，幅度正比于它比最好者差多少。分母加上 ε，避免全体适应度相同时除以零。",
        "火花数四舍五入后还要夹在 a m 和 b m 之间，论文常用 a=0.04、b=0.8，免得最好的烟花炸出几乎全部火花、最差的一个火花都没有。每个火花在随机选出的若干维上加上幅度乘以 U(-1,1)。越界后截回搜索盒。"
      ],
      "formula": {
        "tex": "s_i=m\\frac{y_{\\max}-f_i+\\varepsilon}{\\sum_j(y_{\\max}-f_j)+\\varepsilon},\\quad A_i=\\hat{A}\\frac{f_i-y_{\\min}+\\varepsilon}{\\sum_j(f_j-y_{\\min})+\\varepsilon}",
        "caption": "m 控制火花总量，A 帽是最大爆炸幅度，这里取整个搜索区间的宽度。"
      }
    },
    {
      "title": "高斯火花和距离选择",
      "paragraphs": [
        "除普通火花外，再生成少量高斯火花：随机挑一个烟花，在随机维度上把坐标乘以服从 N(1,1) 的数。乘法会把坐标拉过原点或推远，和加减幅度的普通火花互补。",
        "下一代的名额固定。先无条件留下目标最好的那个点，其余名额在全部烟花和火花里按距离概率抽取：一个点到其他点的距离之和越大，被抽中的概率越高。这样下一代不会只剩最好烟花周围的一簇火花。"
      ]
    },
    {
      "title": "示例的烟花数量",
      "paragraphs": [
        "5 个烟花，m=16，最大幅度等于盒宽，每代另外 5 个高斯火花，共 25 代。选择时用距离之和加一个很小的数再归一化，避免完全重合的点概率为零导致抽不到足够的名额。输出全过程见过的最小平方和。",
        "最好烟花的幅度分子只剩 ε，火花贴着它爆炸；最差烟花的火花少、幅度大，用来扫过正方形的其余部分。距离选择保证下一代不会只剩下最好烟花周围的那一小团。"
      ]
    }
  ],
  "pros": [
    "好解附近自动加密采样，差解仍然以大步长探索。",
    "距离概率选择把多样性写进了下一代，不需要额外的小生境半径。",
    "火花数有上下界，单代评价次数相对稳定。"
  ],
  "cons": [
    "距离选择要算候选两两距离，火花一多，这一步比爆炸本身贵。",
    "高斯火花是乘法扰动，坐标接近 0 时几乎不动，远离 0 时又可能直接飞出盒子后被截断。"
  ],
  "pitfalls": [
    {
      "title": "幅度公式漏掉 ε",
      "detail": "最好烟花的分子是 0，若分母也因数值误差变成 0，幅度变成 NaN，后续选择全部失效。分子分母都应加上同一个小的 ε。"
    },
    {
      "title": "下一代只留最好的火花",
      "detail": "距离概率被拿掉以后，所有名额都挤在当前最好烟花的小邻域里，大范围探索只剩第一代。"
    }
  ],
  "knobs": [
    {
      "name": "m 以及 a、b",
      "hint": "m=16 是单代火花的尺度。a=0.04、b=0.8 限制每个烟花至少和至多炸多少。"
    },
    {
      "name": "高斯火花个数",
      "hint": "示例固定为 5。太多会用乘法扰动打散已经形成的小爆炸。"
    }
  ],
  "python": [
    {
      "filename": "fireworks.py",
      "caption": "二维球函数。火花数和幅度用 Tan 与 Zhu 的归一化公式，保留最优个体后再按距离概率选其余个体。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(15)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T, m = 5, 25, 16\nA_hat = hi - lo\na_coef, b_coef, eps = 0.04, 0.8, 1e-8\nlo_s = int(round(a_coef * m))\nhi_s = int(round(b_coef * m))\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nfor _ in range(T):\n    ymax = float(fit.max())\n    ymin = float(fit.min())\n    sparks, spark_fit = [], []\n    denom_s = float(np.sum(ymax - fit) + eps)\n    denom_a = float(np.sum(fit - ymin) + eps)\n    for i in range(N):\n        raw_s = m * (ymax - fit[i] + eps) / denom_s\n        Si = int(np.clip(int(round(raw_s)), lo_s, hi_s))\n        Si = max(Si, 1)\n        Ai = A_hat * (fit[i] - ymin + eps) / denom_a\n        for _spark in range(Si):\n            spark = X[i].copy()\n            z = max(1, int(round(dim * rng.random())))\n            dims = rng.choice(dim, size=z, replace=False)\n            spark[dims] = spark[dims] + Ai * rng.uniform(-1.0, 1.0)\n            spark = np.clip(spark, lo, hi)\n            sparks.append(spark)\n            spark_fit.append(f(spark))\n    for _g in range(5):\n        i = int(rng.integers(N))\n        spark = X[i].copy()\n        z = max(1, int(round(dim * rng.random())))\n        dims = rng.choice(dim, size=z, replace=False)\n        spark[dims] = spark[dims] * rng.normal(1.0, 1.0)\n        spark = np.clip(spark, lo, hi)\n        sparks.append(spark)\n        spark_fit.append(f(spark))\n    cands = np.vstack([X, np.vstack(sparks)])\n    cf = np.concatenate([fit, np.asarray(spark_fit, dtype=float)])\n    best = min(best, float(cf.min()))\n    elite = int(np.argmin(cf))\n    rest = [k for k in range(len(cf)) if k != elite]\n    reach = np.zeros(len(cf))\n    for k in rest:\n        reach[k] = np.sum(np.linalg.norm(cands[k] - cands, axis=1))\n    prob = reach[rest] + 1e-12\n    prob = prob / prob.sum()\n    chosen = rng.choice(rest, size=N - 1, replace=False, p=prob)\n    sel = np.concatenate([[elite], chosen])\n    X = cands[sel]\n    fit = cf[sel]\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "harmony",
    "big-bang-big-crunch",
    "sine-cosine"
  ],
  "sources": [
    "Tan, Y., Zhu, Y. Fireworks algorithm for optimization. International Conference in Swarm Intelligence, LNCS 6145, 2010."
  ]
},
{
  "id": "sine-cosine",
  "name": "正弦余弦算法",
  "nameEn": "Sine Cosine Algorithm",
  "summary": "用一条随迭代线性下降的振幅，乘上正弦或余弦，把每个个体相对当前全局最好解做来回摆动。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "正弦余弦",
    "SCA",
    "sine cosine"
  ],
  "principle": [
    {
      "title": "四个随机数分工固定",
      "paragraphs": [
        "每个个体的每一维使用同一套更新。r1 是振幅，等于 a 乘以 (1 减 t/T)，a 取 2，所以振幅从 2 线性降到 0。r2 等于 2π 乘以一个 (0,1) 随机数，决定正弦或余弦走到周期的哪一处。r3 等于 2 乘以随机数，用来给当前最好解一个随机权重。r4 决定这一维用正弦还是余弦。",
        "r4 小于 0.5 时，新坐标等于旧坐标加上 r1 乘 sin(r2) 再乘 |r3 乘最好解减旧坐标|；否则把正弦换成余弦。绝对值让步长只由距离决定，正弦余弦的符号决定是靠近还是越过最好解。振幅大于 1 时能跨出当前距离，小于 1 时步子落在最好解附近。"
      ],
      "formula": {
        "tex": "r_1=a\\left(1-\\frac{t}{T}\\right),\\quad x\\leftarrow x+r_1\\sin(r_2)\\lvert r_3 x^\\star-x\\rvert",
        "caption": "余弦分支把式中的正弦换成余弦，由 r4 是否小于 0.5 决定。a=2。"
      }
    },
    {
      "title": "最好解要跟着已评价的点更新",
      "paragraphs": [
        "目的地是迄今为止最好的位置。某个个体移动并评价之后，若平方和更小，目的地立刻换成它，后面的个体同一代就能朝新的目的地摆。若等到整代结束才更新，前半种群还在绕已经过时的点振荡。",
        "振幅只跟迭代次数有关，不跟适应度有关。因此所有个体共享同一条下降的 r1。球函数上，后期 r1 接近 0，摆动幅度消失，种群停在当时的最好解附近。"
      ]
    },
    {
      "title": "示例的摆动",
      "paragraphs": [
        "20 个点放在二维正方形中，迭代 60 次。每一维单独抽 r2、r3、r4，r1 全种群共用。越界坐标截回盒子。输出的是运行过程中出现过的最小平方和。",
        "球函数的最优在原点。振幅从 2 降到接近 0 的过程中，个体先以大步越过当前最好解，后期只在最好解周围做很小的正弦或余弦修正，历史最好值因此会停在原点附近。"
      ]
    }
  ],
  "pros": [
    "更新式只有振幅一个调度参数，a=2 是论文的设定。",
    "正弦与余弦以一半对一半的概率切换，方向不必另设分布。",
    "步长自动带有到当前最好解的距离，远离时步子大。"
  ],
  "cons": [
    "目的地只有一个全局最好解，多峰时全体一起摆向它。",
    "r1 线性下降，和适应度是否停滞无关；停得太早时振幅已经没了。"
  ],
  "pitfalls": [
    {
      "title": "r1 不随迭代下降",
      "detail": "振幅一直保持为 2 时，个体在最好解两侧以大步来回翻，最后一代的位置和随机搜索差不多。"
    },
    {
      "title": "把绝对值掉了",
      "detail": "没有绝对值时，步长会带上坐标本身的符号，公式不再是论文里的正弦余弦位置更新。"
    }
  ],
  "knobs": [
    {
      "name": "a",
      "hint": "论文取 2，使 r1 从 2 降到 0。改小 a，一开始就不能越过当前最好解。"
    },
    {
      "name": "切换阈值",
      "hint": "r4 以 0.5 为界选择正弦或余弦。这是等概率，不是需要搜索的参数。"
    }
  ],
  "python": [
    {
      "filename": "sine_cosine.py",
      "caption": "二维球函数上的 SCA。r1 从 2 线性降到 0，r4 决定使用正弦或余弦。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(16)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T, a = 20, 60, 2.0\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest_x = X[int(np.argmin(fit))].copy()\nbest = float(fit.min())\nfor t in range(T):\n    r1 = a * (1.0 - t / T)\n    for i in range(N):\n        for d in range(dim):\n            r2 = 2.0 * np.pi * rng.random()\n            r3 = 2.0 * rng.random()\n            r4 = rng.random()\n            gap = abs(r3 * best_x[d] - X[i, d])\n            if r4 < 0.5:\n                X[i, d] = X[i, d] + r1 * np.sin(r2) * gap\n            else:\n                X[i, d] = X[i, d] + r1 * np.cos(r2) * gap\n        X[i] = np.clip(X[i], lo, hi)\n        val = f(X[i])\n        fit[i] = val\n        if val < best:\n            best = float(val)\n            best_x = X[i].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "arithmetic-optimization",
    "jaya",
    "harmony"
  ],
  "sources": [
    "Mirjalili, S. SCA: A sine cosine algorithm for solving optimization problems. Knowledge-Based Systems, 2016."
  ]
},
{
  "id": "arithmetic-optimization",
  "name": "算术优化",
  "nameEn": "Arithmetic Optimization Algorithm",
  "summary": "用递增的 MOA 决定本步走探索还是开发。探索用乘除把最好解按 MOP 缩放，开发在最好解上做加减。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "算术优化",
    "AOA",
    "arithmetic optimization"
  ],
  "principle": [
    {
      "title": "MOA 决定乘除还是加减",
      "paragraphs": [
        "数学优化器加速函数 MOA 从 0.2 线性增到 1：MOA 等于 0.2 加上 t 乘 (1 减 0.2) 再除以 T。数学优化器概率 MOP 等于 1 减 (t 的 1/5 次方除以 T 的 1/5 次方)，随迭代从 1 降到 0。随机数 r1 大于 MOA 时做探索，用除法或乘法；否则做开发，用减法或加法。前期 MOA 小，探索更常发生。",
        "探索时，若 r2 小于 0.5，新坐标等于最好解除以 (MOP 加 ε) 再乘尺度项；否则等于最好解乘 MOP 再乘尺度项。开发时，新坐标等于最好解减去或加上 MOP 乘尺度项。尺度项是 (上界减下界) 乘 μ 再加下界，μ 取论文中的 0.499。"
      ],
      "formula": {
        "tex": "\\mathrm{MOA}=0.2+t\\frac{0.8}{T},\\quad \\mathrm{MOP}=1-\\left(\\frac{t}{T}\\right)^{1/5}",
        "caption": "乘除对应 r1 大于 MOA 的探索，加减对应开发。μ=0.499，ε 防止 MOP 为 0 时除法失败。"
      }
    },
    {
      "title": "尺度项把步长写成边界的函数",
      "paragraphs": [
        "尺度项 ((hi-lo)μ+lo) 在 μ=0.5 且区间关于原点对称时恰好为 0，所以论文把 μ 取成 0.499，使这个数是一个很小的负数而不是精确的零。它的量级由边界决定，不由当前点决定。最好解一旦被乘上这个小系数，坐标会被拉到接近区间中部的位置。",
        "在 [-5, 5] 的球函数上，区间中部就是原点附近，因此乘除和加减都会很快把点送到平方和很小的地方。这是原式在对称盒子上的直接结果。示例按这个原式实现，不用后来的随机尺度修正。"
      ]
    },
    {
      "title": "示例的种群",
      "paragraphs": [
        "20 个个体，迭代 40 次。每个个体的每一维独立抽 r2、r3，r1 在该个体的各维之间共用，以便同一步要么整维探索、要么整维开发。新位置截回盒子。若它优于历史最好解，就更新最好解。输出历史最小平方和。"
      ]
    }
  ],
  "pros": [
    "MOA 从探索逐步转到开发，调度只有起点 0.2 和终点 1。",
    "四个算术运算的分工在论文里写死了，实现时不容易把算子换错位置。",
    "MOP 用 1/5 次方下降，前期下降慢、后期才快速收束。"
  ],
  "cons": [
    "尺度项由边界决定。区间关于 0 对称时，它接近 0，搜索被公式本身拉向盒子中部。",
    "更新式不使用当前个体的位置，种群多样性只靠最好解和随机分支维持。"
  ],
  "pitfalls": [
    {
      "title": "把 μ 设成 0.5",
      "detail": "对称区间上尺度项变成 0，乘除和加减都把坐标写成 0 或最好解本身，搜索不再按 MOP 变化。论文用 0.499。"
    },
    {
      "title": "乘除和加减的条件写反",
      "detail": "r1 大于 MOA 才是探索阶段的乘除。写反以后，前期反而在最好解上做很小的加减，和 MOA 递增的设计相反。"
    }
  ],
  "knobs": [
    {
      "name": "MOA 的上下端",
      "hint": "下端 0.2、上端 1。下端越高，一开始就越常进入加减。"
    },
    {
      "name": "μ",
      "hint": "固定 0.499。它不是每代重抽的随机数，而是尺度项里的常数。"
    }
  ],
  "python": [
    {
      "filename": "arithmetic_optimization.py",
      "caption": "二维球函数上的 AOA。MOA 从 0.2 增到 1，MOP 按 1/5 次方衰减，μ=0.499。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(17)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T, mu, eps = 20, 40, 0.499, 1e-8\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nbest_x = X[int(np.argmin(fit))].copy()\nfor t in range(T):\n    MOA = 0.2 + t * (1.0 - 0.2) / T\n    MOP = 1.0 - (t ** (1.0 / 5.0)) / (T ** (1.0 / 5.0))\n    span = (hi - lo) * mu + lo\n    for i in range(N):\n        r1 = rng.random()\n        new = np.empty(dim)\n        for j in range(dim):\n            r2 = rng.random()\n            r3 = rng.random()\n            if r1 > MOA:\n                if r2 < 0.5:\n                    new[j] = best_x[j] / (MOP + eps) * span\n                else:\n                    new[j] = best_x[j] * MOP * span\n            else:\n                if r3 < 0.5:\n                    new[j] = best_x[j] - MOP * span\n                else:\n                    new[j] = best_x[j] + MOP * span\n        new = np.clip(new, lo, hi)\n        val = f(new)\n        X[i] = new\n        fit[i] = val\n        if val < best:\n            best = float(val)\n            best_x = new.copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "sine-cosine",
    "equilibrium",
    "tlbo"
  ],
  "sources": [
    "Abualigah, L., Diabat, A., Mirjalili, S., Abd Elaziz, M., Gandomi, A. H. The arithmetic optimization algorithm. Computer Methods in Applied Mechanics and Engineering, 2021."
  ]
},
{
  "id": "water-cycle",
  "name": "水循环算法",
  "nameEn": "Water Cycle Algorithm",
  "summary": "最好的雨滴是海，其次是河，其余是溪流。溪流流向河，河流向海。河靠近海之后蒸发，再降雨重新初始化。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous",
    "constrained"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "水循环",
    "WCA",
    "water cycle"
  ],
  "principle": [
    {
      "title": "海、河、溪流三级流动",
      "paragraphs": [
        "每一代先按代价排序。最好的一个点是海，接下来 Nsr 减 1 个是河，其余是溪流。溪流按「这条河或海比最差的河海好多少」来分配，代价越低分到的溪流越多，使更好的水体带更多支流。",
        "溪流的新位置等于自己加上 rand 乘 C 乘 (所属河或海减自己)，C=2，rand 的每个分量在 (0,1)。河流再用同一公式流向海。C 大于 1，水可以流过目标、落到目标的另一侧。若溪流变得比它的河更好，两者交换角色；河变得比海更好，则与海交换。"
      ],
      "formula": {
        "tex": "x\\leftarrow x+\\mathrm{rand}\\,C(x_{\\mathrm{target}}-x),\\quad C=2",
        "caption": "目标对溪流是它所属的河或海，对河是海。交换角色发生在流动并重新评价之后。"
      }
    },
    {
      "title": "蒸发和降雨",
      "paragraphs": [
        "河与海的欧氏距离小于 dmax 时，认为河已经汇入海，发生蒸发：这条河以及分给它的溪流全部在搜索盒里重新均匀抽样，海本身保留。蒸发把贴在海上的水送回整个盒子，避免所有点叠在同一个位置。",
        "dmax 每代按 dmax 减 dmax/T 减小，也就是乘上 (1 减 1/T)。初期允许较远的河蒸发，后期只有真正贴到海上的河才重新降雨。示例的 dmax 从 0.4 开始。"
      ]
    },
    {
      "title": "示例的水文",
      "paragraphs": [
        "40 滴雨，其中海和河共 6 个，流动系数 C=2，循环 40 代。每代重新按当前代价指定海和河，再流动、交换、蒸发。输出过程中出现过的最小平方和，海通常一直持有这个值，除非某条河或溪流在流动中变得更好。"
      ]
    }
  ],
  "pros": [
    "海是唯一的全局最好解，河流向海、溪流流向河，结构固定。",
    "C=2 允许水越过目标，单峰上可以一步跨到原点另一侧。",
    "蒸发把已经贴住海的河重新洒开，种群不会只剩一个点。"
  ],
  "cons": [
    "每代都按排序重划河海，溪流的归属不跨代记忆。",
    "dmax 若一开始就大于盒宽，每代都在降雨，流动来不及把海改进。"
  ],
  "pitfalls": [
    {
      "title": "最小化时按原始代价正比分配溪流",
      "detail": "代价越低的海反而分到越少的溪流。应使用与最差河海的代价差，让更好的水体得到更多支流。"
    },
    {
      "title": "蒸发时把海也重新初始化",
      "detail": "全局最好位置被丢掉，下一轮只剩新洒下的随机雨滴。蒸发只重置靠近海的河及其溪流。"
    }
  ],
  "knobs": [
    {
      "name": "Nsr",
      "hint": "海加河的个数。示例为 6。只留海、不留河时，算法变成全体溪流直接流向最好解。"
    },
    {
      "name": "dmax 的初值",
      "hint": "0.4。太大则河经常被打散；太小则要等到几乎重合才降雨。"
    }
  ],
  "python": [
    {
      "filename": "water_cycle.py",
      "caption": "二维球函数。1 个海、5 条河，C=2。河靠近海则蒸发降雨，dmax 从 0.4 按代递减。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(18)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nNpop, Nsr, C, T = 40, 6, 2.0, 40\nX = rng.uniform(lo, hi, size=(Npop, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\ndmax = 0.4\nfor _ in range(T):\n    order = np.argsort(fit)\n    X = X[order]\n    fit = fit[order]\n    n_streams = Npop - Nsr\n    weight = (fit[:Nsr].max() - fit[:Nsr]) + 1e-12\n    ns = np.round(weight / weight.sum() * n_streams).astype(int)\n    while int(ns.sum()) > n_streams:\n        ns[int(np.argmax(ns))] -= 1\n    while int(ns.sum()) < n_streams:\n        ns[int(np.argmax(weight))] += 1\n    streams = list(range(Nsr, Npop))\n    groups = []\n    idx = 0\n    for k in range(Nsr):\n        groups.append(streams[idx:idx + int(ns[k])])\n        idx += int(ns[k])\n    for k in range(Nsr):\n        for s in groups[k]:\n            X[s] = np.clip(X[s] + rng.random(dim) * C * (X[k] - X[s]), lo, hi)\n            fit[s] = f(X[s])\n            if fit[s] < fit[k]:\n                X[s], X[k] = X[k].copy(), X[s].copy()\n                fit[s], fit[k] = fit[k], fit[s]\n    for k in range(1, Nsr):\n        X[k] = np.clip(X[k] + rng.random(dim) * C * (X[0] - X[k]), lo, hi)\n        fit[k] = f(X[k])\n        if fit[k] < fit[0]:\n            X[k], X[0] = X[0].copy(), X[k].copy()\n            fit[k], fit[0] = fit[0], fit[k]\n    for k in range(1, Nsr):\n        if float(np.linalg.norm(X[0] - X[k])) < dmax:\n            X[k] = rng.uniform(lo, hi, size=dim)\n            fit[k] = f(X[k])\n            for s in groups[k]:\n                X[s] = rng.uniform(lo, hi, size=dim)\n                fit[s] = f(X[s])\n    dmax = dmax - dmax / T\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gravitational",
    "harmony",
    "wind-driven"
  ],
  "sources": [
    "Eskandar, H., Sadollah, A., Bahreininejad, A., Hamdi, M. Water cycle algorithm — A novel metaheuristic optimization method for solving constrained engineering optimization problems. Computers & Structures, 2012."
  ]
},
{
  "id": "chemical-reaction",
  "name": "化学反应优化",
  "nameEn": "Chemical Reaction Optimization",
  "summary": "分子的势能是目标值，动能用来支付变差。壁面碰撞、分解、分子间碰撞和合成四类反应都先做能量检查。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "化学反应优化",
    "CRO",
    "chemical reaction optimization"
  ],
  "principle": [
    {
      "title": "势能、动能和缓冲",
      "paragraphs": [
        "每个分子携带位置、势能和动能。势能 PE 就是目标函数值，动能 KE 是还能承受多差的新解的额度。中心缓冲 buffer 接收壁面碰撞损失的那一部分能量。四类反应都先检查反应前后能量是否够付新势能，不够就拒绝，分子保持原样。",
        "壁面无效碰撞只动一个分子：在高斯邻域里取一个新点，若 PE 加 KE 不小于新势能，则接受。剩余能量乘上 q 成为新动能，q 取自 [KELossRate, 1]，其余 (1 减 q) 进入缓冲。改进一定能通过这次检查，因为动能非负；变差只有落在动能以内才被接受。"
      ],
      "formula": {
        "tex": "\\mathrm{KE}'=(\\mathrm{PE}+\\mathrm{KE}-\\mathrm{PE}')q,\\quad q\\in[\\mathrm{KELossRate},1]",
        "caption": "壁面无效碰撞。KELossRate 取 0.2，使每次至少有两成剩余能量进入缓冲。"
      }
    },
    {
      "title": "分解、合成和分子间无效碰撞",
      "paragraphs": [
        "分解把一个分子拆成两个高斯邻域点。若原势能加动能够付两个新势能，剩余能量随机分成两份动能，缓冲不动；若不够但加上缓冲之后够，则把缓冲全部投入，剩余再分成两份动能。两种情形都保持 PE 与 KE 和缓冲的总和不变。",
        "合成取两个动能都已经很小的分子，用它们的中点当作产物。两者的势能加动能之和够付产物势能才接受，剩余全部变成产物的动能，另一个分子从种群删除。分子间无效碰撞则让两个分子各自走一步高斯邻域，总能量够才接受，剩余动能随机分配，不进出缓冲。连续邻域用各向同性高斯，尺度从 0.5 收到 0.05。"
      ]
    },
    {
      "title": "示例怎样安排四类反应",
      "paragraphs": [
        "初始 12 个分子，动能都是 0.8，共 50 代。每一代先让每个分子做一次壁面无效碰撞，再尝试两次分解，最后随机抽一对做合成或分子间碰撞。种群规模因此在十几到二十几之间变化。全局最好解单独记录，不要求它仍留在种群里。输出这个最好势能。"
      ]
    }
  ],
  "pros": [
    "变差的移动必须由动能支付，接受准则有能量账，不是固定温度。",
    "分解增加分子、合成减少分子，种群规模随反应变化。",
    "缓冲把壁面碰撞损失的能量存下来，供以后的分解使用。"
  ],
  "cons": [
    "初始动能要和目标函数的尺度匹配。动能太小，算法只能接受改进；太大则长时间接受很差的点。",
    "四类反应的触发阈值是额外设定。论文用碰撞次数决定分解，示例用一个较短的计数近似。"
  ],
  "pitfalls": [
    {
      "title": "改进也被能量检查拒绝",
      "detail": "新势能更低时，PE 加 KE 一定够付。若实现里把不等号写反，分子会拒绝下坡，搜索停在初始点。"
    },
    {
      "title": "分解不记账就直接加入两个新分子",
      "detail": "种群里凭空出现能量。至少要用 PE+KE 或再加缓冲去支付两个新势能，不够就拒绝这次分解。"
    }
  ],
  "knobs": [
    {
      "name": "初始动能",
      "hint": "示例为 0.8，允许球函数上大约这个幅度的变差。目标换成上百的尺度时要一起放大。"
    },
    {
      "name": "KELossRate",
      "hint": "0.2。越接近 1，壁面碰撞越少往缓冲里存能量，后续分解越难动用缓冲。"
    }
  ],
  "python": [
    {
      "filename": "chemical_reaction.py",
      "caption": "二维球函数。四类反应都做能量检查：壁面碰撞每代对全体执行，分解、合成和分子间碰撞按条件触发。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(19)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN0, T = 12, 50\nKELossRate = 0.2\nmols = []\nfor _i in range(N0):\n    x = rng.uniform(lo, hi, size=dim)\n    mols.append([x, f(x), 0.8, 0])\nbuffer = 0.0\nbest = min(m[1] for m in mols)\nfor t in range(T):\n    scale = 0.45 * (1.0 - t / T) + 0.05\n    for i in range(len(mols)):\n        mols[i][3] += 1\n        trialx = np.clip(mols[i][0] + rng.normal(scale=scale, size=dim), lo, hi)\n        pe = f(trialx)\n        best = min(best, pe)\n        if mols[i][1] + mols[i][2] >= pe:\n            remain = mols[i][1] + mols[i][2] - pe\n            q = float(rng.uniform(KELossRate, 1.0))\n            buffer += remain * (1.0 - q)\n            mols[i][0] = trialx\n            mols[i][1] = pe\n            mols[i][2] = remain * q\n    for _d in range(2):\n        i = int(rng.integers(len(mols)))\n        if mols[i][3] < 4 or len(mols) >= 24:\n            continue\n        x = mols[i][0]\n        n1 = np.clip(x + rng.normal(scale=scale * 2.0, size=dim), lo, hi)\n        n2 = np.clip(x + rng.normal(scale=scale * 2.0, size=dim), lo, hi)\n        pe1, pe2 = f(n1), f(n2)\n        best = min(best, pe1, pe2)\n        base = mols[i][1] + mols[i][2]\n        if base >= pe1 + pe2 or base + buffer >= pe1 + pe2:\n            if base >= pe1 + pe2:\n                remain = base - pe1 - pe2\n            else:\n                remain = base + buffer - pe1 - pe2\n                buffer = 0.0\n            remain = max(0.0, remain)\n            share = float(rng.random())\n            mols[i] = [n1, pe1, remain * share, 0]\n            mols.append([n2, pe2, remain * (1.0 - share), 0])\n    if len(mols) >= 2:\n        pair = [int(v) for v in rng.choice(len(mols), size=2, replace=False)]\n        i, j = pair\n        if mols[i][2] + mols[j][2] < 0.3 and len(mols) > 8:\n            trialx = np.clip(0.5 * (mols[i][0] + mols[j][0]), lo, hi)\n            pe = f(trialx)\n            best = min(best, pe)\n            total = mols[i][1] + mols[j][1] + mols[i][2] + mols[j][2]\n            if total >= pe:\n                drop = max(i, j)\n                keep = min(i, j)\n                mols[keep] = [trialx, pe, total - pe, 0]\n                del mols[drop]\n        else:\n            t1 = np.clip(mols[i][0] + rng.normal(scale=scale, size=dim), lo, hi)\n            t2 = np.clip(mols[j][0] + rng.normal(scale=scale, size=dim), lo, hi)\n            pe1, pe2 = f(t1), f(t2)\n            best = min(best, pe1, pe2)\n            total = mols[i][1] + mols[j][1] + mols[i][2] + mols[j][2]\n            if total >= pe1 + pe2:\n                remain = max(0.0, total - pe1 - pe2)\n                share = float(rng.random())\n                hits_i, hits_j = mols[i][3], mols[j][3]\n                mols[i] = [t1, pe1, remain * share, hits_i]\n                mols[j] = [t2, pe2, remain * (1.0 - share), hits_j]\nbest = float(best)\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "equilibrium",
    "fireworks",
    "electromagnetism"
  ],
  "sources": [
    "Lam, A. Y. S., Li, V. O. K. Chemical-reaction-inspired metaheuristic for optimization. IEEE Transactions on Evolutionary Computation, 2010."
  ]
},
{
  "id": "optics-inspired",
  "name": "光学启发优化",
  "nameEn": "Optics Inspired Optimization",
  "summary": "把另一个解当作球面镜的顶点，用物距和随机曲率求像距，再把像的位置当作候选。这里只做球面镜成像。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "光学启发优化",
    "OIO",
    "optics inspired"
  ],
  "principle": [
    {
      "title": "球面镜这一步",
      "paragraphs": [
        "当前解是物点 O，种群里另一个解是球面镜的顶点 F。物距 p 不使用几何距离，而使用目标值之差的绝对值再加 ε，避免两个适应度相同的解把物距变成 0。曲率半径 r 在正负盒宽之间均匀抽取，可正可负，对应凹面和凸面两种弯曲。",
        "镜面方程是 1/p 加 1/q 等于 2/r，因此像距 q 等于 r p 除以 (2p 减 r)。分母绝对值很小时改成一个小的同号数，避免像距溢出。像的位置 I 等于 F 加上 (q/p) 乘 (O 减 F)。像比物更好才接受。这一步是球面镜成像，没有做论文后半段对每一维的横向像差修正。"
      ],
      "formula": {
        "tex": "q=\\frac{r p}{2p-r},\\quad I=F+\\frac{q}{p}(O-F)",
        "caption": "p 等于两个解的目标值之差的绝对值加 ε。r 为随机曲率。分母过小会被抬到固定的小量。"
      }
    },
    {
      "title": "镜子选谁",
      "paragraphs": [
        "顶点 F 必须是种群中的另一个解，不能是搜索盒里随便一个点。示例用轮盘赌挑选 F，权重是适应度倒数，目标值更小的解更常成为镜面。这样成像多半发生在较优解附近，同时仍然允许较差的解偶尔当镜子。",
        "q/p 可正可负。它为正时，像落在 F 到 O 的射线上；为负时，像落在 F 的另一侧，相当于把 O 对 F 做一次伸缩反射。球函数上，绕一个更靠近原点的镜子反射，有机会落到比两者都更好的位置。"
      ]
    },
    {
      "title": "示例只跑成像",
      "paragraphs": [
        "28 个点，80 代。每个点每代选一个其他解当顶点，抽一次曲率，生成一个像，更好才替换自己。位置截回盒子。输出种群里出现过的最小平方和。",
        "代码里没有横向像差修正：各维共用同一个像距 q/p，不会按论文后半段再对每一维做单独的像差位移。球面镜方程、随机曲率和分母保护就是这一页的全部光学步骤。"
      ]
    }
  ],
  "pros": [
    "候选点由镜面方程给出，步长来自适应度差和曲率，而不是固定高斯方差。",
    "只接受更好的像，种群里每个点的目标值单调不增。",
    "曲率可正可负，同一对物和镜能产生反射和同侧两种像。"
  ],
  "cons": [
    "物距用的是适应度差。两个几何上很远但目标值接近的点会被当成贴在镜面上，像距变得很大。",
    "没有横向像差修正时，各维共用一个像距，相关变量上的各向异性搜索不在这一步里。"
  ],
  "pitfalls": [
    {
      "title": "分母 2p-r 不设下限",
      "detail": "r 抽到接近 2p 时 q 趋于无穷，像落在盒子角落，数值也会出现 Inf。需要在分母绝对值很小时改用一个小的同号数。"
    },
    {
      "title": "把这一步当成完整 OIO",
      "detail": "Kashan 的算法在球面镜之后还有横向像差校正，用来按维修正像的位置。示例明确只实现球面镜成像。"
    }
  ],
  "knobs": [
    {
      "name": "曲率范围",
      "hint": "示例取正负盒宽。范围太小，像几乎贴着镜子；范围太大，分母更容易接近零。"
    },
    {
      "name": "镜子的选择权重",
      "hint": "按适应度倒数做轮盘赌。改成均匀挑选时，差解当镜子的次数变多，好区域的成像变少。"
    }
  ],
  "python": [
    {
      "filename": "optics_inspired.py",
      "caption": "二维球函数。另一个解作为球面镜顶点，按镜面方程求像。不做横向像差修正。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(20)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T, eps = 28, 80, 1e-8\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nfor _ in range(T):\n    for i in range(N):\n        weights = 1.0 / (fit + 1e-12)\n        weights[i] = 0.0\n        weights = weights / weights.sum()\n        j = int(rng.choice(N, p=weights))\n        p = abs(float(fit[i] - fit[j])) + eps\n        radius = float(rng.uniform(-(hi - lo), hi - lo))\n        if abs(radius) < 1e-6:\n            radius = 1e-6\n        denom = 2.0 * p - radius\n        if abs(denom) < 1e-8:\n            denom = 1e-8 if denom >= 0.0 else -1e-8\n        q = radius * p / denom\n        image = np.clip(X[j] + (q / p) * (X[i] - X[j]), lo, hi)\n        val = f(image)\n        if val < fit[i]:\n            X[i] = image\n            fit[i] = val\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gravitational",
    "black-hole",
    "electromagnetism"
  ],
  "sources": [
    "Kashan, A. H. A new metaheuristic for optimization: Optics inspired optimization (OIO). Computers & Operations Research, 2015."
  ]
},
{
  "id": "black-hole",
  "name": "黑洞算法",
  "nameEn": "Black Hole Algorithm",
  "summary": "当前最好解是黑洞。其余星体沿随机步长向黑洞移动。落入事件视界的星被吞掉，并在搜索盒里重新生成。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "黑洞算法",
    "black hole",
    "BH"
  ],
  "principle": [
    {
      "title": "星体向黑洞移动",
      "paragraphs": [
        "种群里目标值最小的个体被指定为黑洞，其余是恒星。每颗恒星的新位置等于自己加上一个 (0,1) 随机向量乘以 (黑洞位置减自己)。随机向量的每个分量独立，所以各维靠近黑洞的比例不同。这个移动总是执行，不另加一层「变好才接受」的过滤。",
        "若某颗恒星移动后的目标值低于黑洞，两者交换身份：这颗恒星成为新的黑洞，原来的黑洞变回普通恒星。交换的是「谁是黑洞」，不是对移动本身做贪婪取舍。论文用这个规则保证黑洞始终是当前最好的星。"
      ],
      "formula": {
        "tex": "x\\leftarrow x+\\mathrm{rand}\\,(x_{\\mathrm{BH}}-x),\\quad R=\\frac{f(x_{\\mathrm{BH}})}{\\sum_i f_i}",
        "caption": "视界半径是黑洞的目标值除以全体目标值之和。目标值需为正；若出现非正值，先整体平移到正数。"
      }
    },
    {
      "title": "事件视界只负责吞噬",
      "paragraphs": [
        "视界半径 R 等于黑洞目标值除以全体目标值之和。球函数的值本身非负，最好解又通常严格大于 0，因此直接使用原始目标值。若某次评价出现非正值，则整体加上一个平移，使最小值为一个很小的正数后再算 R。",
        "恒星到黑洞的距离小于 R 时，这颗星被视界吞掉，不与任何点比较，直接在搜索盒里均匀重新生成。新星若比黑洞更好，同样立刻成为新黑洞。R 是目标值的比值，通常远小于盒宽，所以只有已经贴到黑洞附近的星会被重新洒出。"
      ]
    },
    {
      "title": "示例里的星团",
      "paragraphs": [
        "30 颗星，50 轮。每轮先让所有非黑洞星移动并按需交换黑洞身份，再按当前目标值计算一次视界，吞噬落入其中的星。位置始终截在盒子内。输出黑洞曾经达到的最小平方和。",
        "球函数非负，最好解又几乎不会恰好是 0，所以视界直接用原始目标值之比，平移分支不会触发。恒星从黑洞两侧同时靠近时，插值点可以比当前黑洞更接近原点，从而完成身份交换。"
      ]
    }
  ],
  "pros": [
    "更新式只有朝向最好解的一次随机插值，没有速度项。",
    "视界用目标值之比自动缩放，不需要单独设定吸收半径。",
    "被吞噬的星直接重生，给已经塌缩的种群补新的起点。"
  ],
  "cons": [
    "随机系数在 0 和 1 之间，恒星不会一次越过黑洞，除非它原本就在黑洞的另一侧。",
    "视界半径是无量纲的适应度之比，和坐标的单位并不相同，吸收只在距离数值上小于这个比值时发生。"
  ],
  "pitfalls": [
    {
      "title": "移动之后还要求变好才留下",
      "detail": "论文的移动总是生效。另加贪婪接受会让差方向上的分量退回去，和「整颗星朝黑洞移动」不是同一个更新。"
    },
    {
      "title": "视界里用了未平移的负适应度",
      "detail": "目标和为负或为零时，R 失去半径的意义。目标非正时要先平移成正数，球函数一般用不到这一步。"
    }
  ],
  "knobs": [
    {
      "name": "星体个数",
      "hint": "30。视界公式的分母随星体增多而变大，R 变小，吞噬更少。"
    },
    {
      "name": "是否在重生后立刻比较黑洞",
      "hint": "重生是均匀随机点。它若更好就应成为新黑洞，否则这次重生只增加一颗普通星。"
    }
  ],
  "python": [
    {
      "filename": "black_hole.py",
      "caption": "二维球函数。恒星向黑洞随机移动，落入视界的星重新初始化。适应度为正，视界不用平移。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(21)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T = 30, 50\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbh = int(np.argmin(fit))\nbest = float(fit[bh])\nfor _ in range(T):\n    for i in range(N):\n        if i == bh:\n            continue\n        X[i] = np.clip(X[i] + rng.random(dim) * (X[bh] - X[i]), lo, hi)\n        fit[i] = f(X[i])\n        if fit[i] < fit[bh]:\n            bh = i\n            best = float(fit[bh])\n    low = float(fit.min())\n    shift = 0.0 if low > 0.0 else 1e-12 - low\n    positive = fit + shift\n    radius = float(positive[bh] / positive.sum())\n    for i in range(N):\n        if i == bh:\n            continue\n        if float(np.linalg.norm(X[i] - X[bh])) < radius:\n            X[i] = rng.uniform(lo, hi, size=dim)\n            fit[i] = f(X[i])\n            if fit[i] < fit[bh]:\n                bh = i\n                best = float(fit[bh])\nbest = float(best)\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gravitational",
    "multi-verse",
    "big-bang-big-crunch"
  ],
  "sources": [
    "Hatamlou, A. Black hole: A new heuristic optimization approach for data clustering. Information Sciences, 2013."
  ]
},
{
  "id": "multi-verse",
  "name": "多元宇宙优化",
  "nameEn": "Multi-Verse Optimizer",
  "summary": "宇宙按膨胀率排序。以 WEP 的概率经虫洞在最好宇宙附近重写坐标，否则从更好的宇宙经白洞拷贝这一维。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "多元宇宙",
    "MVO",
    "multi-verse optimizer"
  ],
  "principle": [
    {
      "title": "膨胀率、虫洞和白洞",
      "paragraphs": [
        "每个宇宙是一个解，膨胀率在最小化问题里就是目标值，越小越好。每代先按膨胀率排序。虫洞存在概率 WEP 从 0.2 线性增到 1，旅行距离率 TDR 等于 1 减 t 的 1/6 次方除以 T 的 1/6 次方，从 1 降到 0。",
        "对每个宇宙的每一维，若随机数小于 WEP，这一维被虫洞重写到当前最好宇宙附近：以一半概率加上、一半概率减去 TDR 乘一个盒子里的均匀随机数。若随机数不小于 WEP，则从膨胀率更好的宇宙里按轮盘赌选一个白洞，把那一维原样拷贝过来。最好的宇宙没有更好的白洞，这一维保持不变。"
      ],
      "formula": {
        "tex": "\\mathrm{WEP}=0.2+\\frac{t}{T}(1-0.2),\\quad \\mathrm{TDR}=1-\\frac{t^{1/6}}{T^{1/6}}",
        "caption": "虫洞偏移的幅度是 TDR 乘 ((上界减下界) 乘随机数加下界)。t 从 0 走到 T 时，WEP 到 1，TDR 到 0。"
      }
    },
    {
      "title": "轮盘赌只在更好的宇宙上转",
      "paragraphs": [
        "排序之后，第 i 个宇宙只能向排在它前面的宇宙要物体，权重是那些宇宙适应度的倒数。这样白洞总是膨胀率更高（目标值更小）的宇宙，黑洞是接收者。拷贝按维进行，一个宇宙可以同时拼上来自不同白洞的坐标。",
        "WEP 后期接近 1，几乎每一维都走虫洞；同时 TDR 接近 0，虫洞偏移消失，全体宇宙被写到当前最好解上。前期 TDR 接近 1，虫洞会把坐标扔到最好解加减整个盒子尺度的位置，再截回边界。"
      ]
    },
    {
      "title": "示例的宇宙数目",
      "paragraphs": [
        "30 个宇宙，迭代计数从 0 到 50。每代排序、按 WEP 和 TDR 生成新位置并截回盒子，再重新评价。历史最小平方和单独累计，因为虫洞可能暂时把当前最好宇宙也改写。",
        "最后一代 WEP 为 1、TDR 为 0，虫洞把每个坐标写成当前最好宇宙的对应分量。在此之前，1/6 次方的 TDR 下降较慢，大范围虫洞仍有机会把某个宇宙送到更靠近原点的位置。"
      ]
    }
  ],
  "pros": [
    "WEP 上升、TDR 下降，探索和开发由两条显式曲线分工。",
    "白洞机制按维交换，不需要设计向量级别的交叉点。",
    "轮盘赌偏向更好的宇宙，差解仍能从多个好解拼坐标。"
  ],
  "cons": [
    "虫洞偏移在前期是整个盒子的量级，最好解也会被改写，必须另记历史最优。",
    "TDR 用 1/6 次方，前期下降很慢，大步虫洞会持续相当多代。"
  ],
  "pitfalls": [
    {
      "title": "白洞可以选比自己差的宇宙",
      "detail": "接收者会不断抄入更差的坐标。排序后只允许从前面的宇宙拷贝，才是白洞送出、黑洞接收。"
    },
    {
      "title": "TDR 乘的是一个很小的固定步长",
      "detail": "论文的偏移是 TDR 乘上盒子内的一个随机点，不是 TDR 乘局部高斯。前期就该能跳到盒子的另一侧。"
    }
  ],
  "knobs": [
    {
      "name": "WEP 的起止",
      "hint": "从 0.2 到 1。起点越高，越早开始围绕最好宇宙做虫洞。"
    },
    {
      "name": "TDR 的指数",
      "hint": "1/6。指数越大，旅行距离掉得越快，后期更早只剩白洞拷贝。"
    }
  ],
  "python": [
    {
      "filename": "multi_verse.py",
      "caption": "二维球函数上的 MVO。WEP 从 0.2 到 1，TDR 按 1/6 次方下降。虫洞围绕最好宇宙，白洞按轮盘赌拷贝。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(22)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T = 30, 50\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nfor t in range(T + 1):\n    order = np.argsort(fit)\n    X = X[order].copy()\n    fit = fit[order].copy()\n    best_x = X[0].copy()\n    best = min(best, float(fit[0]))\n    WEP = 0.2 + (t / T) * (1.0 - 0.2)\n    TDR = 1.0 - (t ** (1.0 / 6.0)) / (T ** (1.0 / 6.0))\n    newX = X.copy()\n    for i in range(N):\n        for j in range(dim):\n            if rng.random() < WEP:\n                step = TDR * ((hi - lo) * rng.random() + lo)\n                if rng.random() < 0.5:\n                    newX[i, j] = best_x[j] + step\n                else:\n                    newX[i, j] = best_x[j] - step\n            elif i > 0:\n                weights = 1.0 / (fit[:i] + 1e-12)\n                weights = weights / weights.sum()\n                white = int(rng.choice(i, p=weights))\n                newX[i, j] = X[white, j]\n        newX[i] = np.clip(newX[i], lo, hi)\n    X = newX\n    fit = np.array([f(row) for row in X])\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "black-hole",
    "gravitational",
    "wind-driven"
  ],
  "sources": [
    "Mirjalili, S., Mirjalili, S. M., Hatamlou, A. Multi-verse optimizer: a nature-inspired algorithm for global optimization. Neural Computing and Applications, 2016."
  ]
},
{
  "id": "jaya",
  "name": "Jaya",
  "nameEn": "Jaya Algorithm",
  "summary": "新位置同时靠近当前最好解、远离当前最差解。更新里只有两个随机数，没有需要事先标定的控制参数。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous",
    "constrained"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "Jaya",
    "胜者败者",
    "Jaya algorithm"
  ],
  "principle": [
    {
      "title": "最好项和最差项同时出现",
      "paragraphs": [
        "每个个体的新位置等于自己加上 r1 乘 (最好解减当前坐标的绝对值)，再减去 r2 乘 (最差解减当前坐标的绝对值)。r1、r2 的每个分量独立取自 (0,1)。绝对值作用在当前个体的各个坐标上，不是作用在最好解上。",
        "第一项把个体推向最好解，并带一个把坐标绝对值拉小的分量；第二项推离最差解。两项都用当前代开始时的最好解和最差解，代内更新不改写这两个参照，避免前面的个体一旦移动就换掉全班的方向。"
      ],
      "formula": {
        "tex": "x'=x+r_1(x_{\\mathrm{best}}-|x|)-r_2(x_{\\mathrm{worst}}-|x|)",
        "caption": "绝对值按坐标分量计算。新位置更好才替换，否则保留原个体。"
      }
    },
    {
      "title": "没有算法自己的控制参数",
      "paragraphs": [
        "Jaya 不设置学习率、惯性或温度。种群规模和代数就是预算。接受规则是贪婪的：新位置的目标值更小才写入。因此每个个体的历史目标值单调不增，种群不会为了探索而主动变差。",
        "最好解与最差解如果在某一维上数值接近，这一维的两项几乎抵消，个体主要被绝对值项拉向 0。球函数的最优正好在原点，这一项和最优位置一致；换一个最优不在原点的函数时，绝对值项仍然把大坐标往回拉，需要靠最好解那一项来校正。"
      ]
    },
    {
      "title": "示例的代",
      "paragraphs": [
        "20 个个体，40 代。每代确定最好和最差之后，为每个个体生成一个候选，截回盒子，更好才接受。输出全种群出现过的最小平方和。",
        "参照点在代开始时复制出来，代内的接受不会改写本代的最好解和最差解。球函数上，绝对值项把较大的坐标拉向 0，最好解那一项再把个体送向当前离原点最近的成员。"
      ]
    }
  ],
  "pros": [
    "公式里没有需要标定的系数，随机性只来自 r1 和 r2。",
    "同时使用最好和最差两个端点，不只有吸引力。",
    "贪婪接受使每个个体的目标值不会回退。"
  ],
  "cons": [
    "参照只有当前最好和最差，多峰时全体共享同一个最好解。",
    "绝对值项偏向小坐标。最优远离原点时，这一项会把搜索往回拉。"
  ],
  "pitfalls": [
    {
      "title": "去掉绝对值",
      "detail": "一些转述把公式写成最好解减当前解。Rao 的更新用的是最好解减当前坐标的绝对值，两项的意义并不相同。"
    },
    {
      "title": "代内立刻更新最好解",
      "detail": "第一个个体一旦改进，后面的个体就面对新的最好和最差，同代的步子不再来自同一次排序。应使用本代开始时的两个端点。"
    }
  ],
  "knobs": [
    {
      "name": "种群规模",
      "hint": "20。Jaya 没有别的算法参数，规模决定每一代能看到多少个不同的 r1、r2。"
    },
    {
      "name": "代数",
      "hint": "40。贪婪接受下，代数用尽前每个个体都不会变差，停止只由预算决定。"
    }
  ],
  "python": [
    {
      "filename": "jaya.py",
      "caption": "二维球函数上的 Jaya。同时趋向最好解、离开最差解，候选更好才接受。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(23)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T = 20, 40\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nfor _ in range(T):\n    b = int(np.argmin(fit))\n    w = int(np.argmax(fit))\n    best_x = X[b].copy()\n    worst_x = X[w].copy()\n    newX = X.copy()\n    newF = fit.copy()\n    for i in range(N):\n        r1 = rng.random(dim)\n        r2 = rng.random(dim)\n        trial = X[i] + r1 * (best_x - np.abs(X[i])) - r2 * (worst_x - np.abs(X[i]))\n        trial = np.clip(trial, lo, hi)\n        val = f(trial)\n        if val < fit[i]:\n            newX[i] = trial\n            newF[i] = val\n    X = newX\n    fit = newF\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "tlbo",
    "sine-cosine",
    "arithmetic-optimization"
  ],
  "sources": [
    "Rao, R. V. Jaya: A simple and new optimization algorithm for solving constrained and unconstrained optimization problems. International Journal of Industrial Engineering Computations, 2016."
  ]
},
{
  "id": "brain-storm",
  "name": "头脑风暴优化",
  "nameEn": "Brain Storm Optimization",
  "summary": "用自行实现的 k-means 把想法分成 3 簇。多数时候沿用一簇的中心或成员，偶尔把两个簇中心加权混合，再加上对数 S 形衰减的高斯噪声。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "头脑风暴优化",
    "BSO",
    "brain storm"
  ],
  "principle": [
    {
      "title": "聚类和中心思想",
      "paragraphs": [
        "每一代把当前想法做几次 k-means。示例自己写划分：随机挑 3 个想法当初始均值，重复 6 轮，把每个点分到最近的均值，再用簇内成员的坐标均值更新中心。空簇则随机补一个想法当均值。",
        "产生新想法时说的「中心」不是这个坐标均值，而是该簇里目标值最好的个体，对应讨论里的中心思想。以概率 0.8 只使用一个簇：再以概率 0.4 直接取中心思想，否则随机取簇内一个普通想法。以概率 0.2 同时选两个簇，把两个中心思想按随机权重相加。"
      ],
      "formula": {
        "tex": "\\xi=\\mathrm{logsig}\\left(\\frac{0.5T-t}{k}\\right)U(0,1)",
        "caption": "logsig(z)=1/(1+e^{-z})。k 是斜率，示例取 20。新想法等于选中的种子加上 ξ 乘标准正态向量。"
      }
    },
    {
      "title": "噪声按对数 S 形减小",
      "paragraphs": [
        "种子确定之后加上高斯噪声。噪声幅度 ξ 等于 logsig((0.5T 减 t)/k) 再乘一个 (0,1) 随机数。迭代过半之前 logsig 大于 0.5，噪声较大；之后小于 0.5，噪声收束，但不会在最后一代变成精确的 0。",
        "新想法只在目标值更好时替换当前这个个体。因此每个想法的历史记录单调变好，簇中心也只会换成更优的成员。k-means 的均值只负责划分，不直接当作新个体写回种群。"
      ]
    },
    {
      "title": "示例的讨论轮次",
      "paragraphs": [
        "30 个想法、3 个簇、40 轮。概率 0.8 和 0.4 是 Shi 的常用设定。越界想法截回盒子。输出任何一次噪声扰动后见过的最小平方和，包括没有写回种群的那次评价。",
        "k-means 只跑 6 轮，用来把坐标接近的想法划开。新想法的种子则取簇内最好个体，或两个簇内最好个体的随机凸组合，再叠加 logsig 缩放后的高斯噪声。"
      ]
    }
  ],
  "pros": [
    "聚类把相似想法放在一起，新想法主要在某一簇内部变化。",
    "两个簇中心的混合提供跨簇的新方向，不需要单独的交叉算子。",
    "logsig 调度只依赖迭代进度，噪声尺度有一条固定曲线。"
  ],
  "cons": [
    "k-means 用坐标欧氏距离。目标值接近但位置很远的想法不会被分到一起。",
    "每代都重新聚类，簇的编号不保留，不能把某一簇的身份解释成稳定的小生境。"
  ],
  "pitfalls": [
    {
      "title": "用坐标均值当中心思想",
      "detail": "k-means 的均值可能落在一个谁都没评价过的位置，而且它不一定更好。产生新想法时应使用簇内目标最好的个体。"
    },
    {
      "title": "噪声不乘 logsig",
      "detail": "固定方差的高斯在后期仍以同样的幅度扰动中心，已经聚拢的想法会被反复打散。"
    }
  ],
  "knobs": [
    {
      "name": "簇数 k",
      "hint": "示例固定为 3。二维里簇再多，很多簇只会有一两个点，中心和普通想法几乎是同一个点。"
    },
    {
      "name": "单簇概率与用中心的概率",
      "hint": "0.8 和 0.4。前者越高，跨簇混合越少；后者越高，越常直接在最好想法上加噪声。"
    }
  ],
  "python": [
    {
      "filename": "brain_storm.py",
      "caption": "二维球函数。3 个簇的手写 k-means，高概率使用单簇，高斯噪声乘 logsig 调度。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(24)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, k, T = 30, 3, 40\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\np_one, p_center, slope = 0.8, 0.4, 20.0\n\ndef kmeans(points, n_clusters, iters=6):\n    centers = points[rng.choice(len(points), size=n_clusters, replace=False)].copy()\n    labels = np.zeros(len(points), dtype=int)\n    for _ in range(iters):\n        dist = np.linalg.norm(points[:, None, :] - centers[None, :, :], axis=2)\n        labels = np.argmin(dist, axis=1)\n        for c in range(n_clusters):\n            members = points[labels == c]\n            if len(members) == 0:\n                centers[c] = points[int(rng.integers(len(points)))]\n            else:\n                centers[c] = members.mean(axis=0)\n    return labels\n\nfor t in range(T):\n    labels = kmeans(X, k)\n    centers = np.zeros((k, dim))\n    for c in range(k):\n        members = np.where(labels == c)[0]\n        if len(members) == 0:\n            centers[c] = X[int(rng.integers(N))]\n        else:\n            centers[c] = X[members[int(np.argmin(fit[members]))]]\n    logsig = 1.0 / (1.0 + np.exp(-(0.5 * T - t) / slope))\n    for i in range(N):\n        if rng.random() < p_one:\n            sizes = np.array([np.sum(labels == c) for c in range(k)], dtype=float)\n            sizes = np.maximum(sizes, 1.0)\n            sizes = sizes / sizes.sum()\n            c = int(rng.choice(k, p=sizes))\n            members = np.where(labels == c)[0]\n            if len(members) == 0 or rng.random() < p_center:\n                seed_x = centers[c].copy()\n            else:\n                seed_x = X[int(rng.choice(members))].copy()\n        else:\n            c1, c2 = [int(v) for v in rng.choice(k, size=2, replace=False)]\n            coef = float(rng.random())\n            seed_x = coef * centers[c1] + (1.0 - coef) * centers[c2]\n        xi = logsig * float(rng.random())\n        trial = np.clip(seed_x + xi * rng.normal(size=dim), lo, hi)\n        val = f(trial)\n        if val < fit[i]:\n            X[i] = trial\n            fit[i] = val\n        best = min(best, float(val))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "imperialist",
    "tlbo",
    "fireworks"
  ],
  "sources": [
    "Shi, Y. Brain storm optimization algorithm. International Conference in Swarm Intelligence, LNCS 6728, 2011."
  ]
},
{
  "id": "big-bang-big-crunch",
  "name": "大爆炸-大坍缩",
  "nameEn": "Big Bang–Big Crunch",
  "summary": "大坍缩把种群收成按适应度倒数加权的质心。大爆炸再围绕质心散布新点，散布幅度按 1 加迭代次数缩小。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "大爆炸大坍缩",
    "BBBC",
    "big bang big crunch"
  ],
  "principle": [
    {
      "title": "质心按适应度的倒数加权",
      "paragraphs": [
        "大坍缩把当前所有点收成一个质心。权重是适应度的倒数，目标值越小，对质心的拉力越大。球函数非负，分母使用适应度本身；若适应度小于等于 0，先平移到正数，并给分母加一个 1e-12 的下限，避免除以零。",
        "质心是 sum(x/f) 除以 sum(1/f)。它不是最好解的位置，除非最好解的权重已经压过其余所有点。差解仍有一份很小的权重，质心会略微偏离当前最好点。"
      ],
      "formula": {
        "tex": "x_c=\\frac{\\sum_i x_i/f_i}{\\sum_i 1/f_i},\\quad x=x_c+\\frac{U(-1,1)\\,(hi-lo)}{1+t}",
        "caption": "大爆炸的随机数按维独立取自 (-1,1)。分母里的适应度在非正时先平移。"
      }
    },
    {
      "title": "大爆炸的幅度只跟代数有关",
      "paragraphs": [
        "新点等于质心加上 U(-1,1) 乘 (上界减下界) 再除以 (1 加代数)。代数从 0 开始，第一代的散布可以覆盖整个盒宽，之后每代的最大偏移按 1、1/2、1/3 这样下降。这是均匀散布，不是正态分布；两者都满足「围绕质心、幅度随时间缩小」。",
        "当前最好点在大爆炸时保留下来，不参与重新散布。其余点全部替换。下一轮坍缩仍用倒数权重，保留下来的最好点会以最大的权重把质心拉向自己，同时新点里若出现更好的位置，就在下一轮成为新的保留点。"
      ]
    },
    {
      "title": "示例的爆炸次数",
      "paragraphs": [
        "30 个点，60 次坍缩和爆炸。散布后截回盒子。输出保留点曾经达到的最小平方和。到第 60 次时，偏移上限是盒宽的 1/61，新点已经紧贴质心。",
        "权重使用适应度倒数。球函数的值非负，只在分母上加 1e-12，不做「减去当前最小值」的改写，避免最好点独占全部权重、质心退化成最好点本身。"
      ]
    }
  ],
  "pros": [
    "每一代只维护一个质心，不需要速度、记忆或配对。",
    "倒数权重让更好的点自动占据质心，不必另设选择概率。",
    "散布幅度由代数封闭决定，后期不会突然再炸到整个盒子。"
  ],
  "cons": [
    "只有一个质心，多峰时其余盆地在一次坍缩后就失去代表。",
    "幅度只按代数缩小，和质心是否还在移动无关。质心若停得早，后面的爆炸只在错误位置附近加密。"
  ],
  "pitfalls": [
    {
      "title": "权重用适应度而不是倒数",
      "detail": "最小化时这会把质心拉向最差的点。大坍缩的权重是 1/f，并且 f 必须保持为正。"
    },
    {
      "title": "最好点也不保留",
      "detail": "质心是加权平均，不一定等于最好点。若爆炸把全部个体替换掉，当前最好的坐标会丢失，只能指望新点再次抽中。"
    }
  ],
  "knobs": [
    {
      "name": "种群规模",
      "hint": "30。质心的权重由全体决定，点太少时一个中等解就能把质心拉偏。"
    },
    {
      "name": "幅度里的代数",
      "hint": "分母用 1+t。改成常数则爆炸半径不缩，质心算得再准也会被重新洒满整个盒子。"
    }
  ],
  "python": [
    {
      "filename": "big_bang_big_crunch.py",
      "caption": "二维球函数。质心按 1/f 加权，新点以盒宽除以 1 加代数的幅度均匀散布，并保留当前最好点。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(25)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T = 30, 60\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nbest_x = X[int(np.argmin(fit))].copy()\nspan = hi - lo\nfor t in range(T):\n    shifted = fit - min(0.0, float(fit.min())) + 1e-12\n    w = 1.0 / shifted\n    center = (X * w[:, None]).sum(axis=0) / w.sum()\n    X[0] = best_x\n    fit[0] = best\n    for i in range(1, N):\n        X[i] = np.clip(center + rng.uniform(-1.0, 1.0, size=dim) * span / (1 + t), lo, hi)\n        fit[i] = f(X[i])\n    bi = int(np.argmin(fit))\n    if fit[bi] < best:\n        best = float(fit[bi])\n        best_x = X[bi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gravitational",
    "fireworks",
    "black-hole"
  ],
  "sources": [
    "Erol, O. K., Eksin, I. A new optimization method: big bang–big crunch. Advances in Engineering Software, 2006."
  ]
},
{
  "id": "electromagnetism",
  "name": "类电磁机制",
  "nameEn": "Electromagnetism-like Mechanism",
  "summary": "电荷由相对最好解的适应度决定。比自己好的点吸引，比自己差的点排斥，再沿合力方向按剩余边界随机走一步。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "类电磁机制",
    "EM",
    "electromagnetism-like"
  ],
  "principle": [
    {
      "title": "电荷和合力",
      "paragraphs": [
        "每个点的电荷 q 等于 exp(负的维数乘 (自己的目标值减最好目标值) 再除以全体 (目标值减最好目标值) 之和)。最好点的电荷是 1，其余点严格更小。维数乘在指数里，是为了让高维时电荷的差别仍然明显；二维里这个因子就是 2。",
        "点 i 受到点 j 的力，大小是 q_i q_j 除以距离平方。若 j 的目标值更好，力沿 j 减 i 的方向，是吸引；若 j 更差，力沿相反方向，是排斥。全体其他点的力相加得到合力。距离平方加上一个很小的数，避免两点重合时除以零。"
      ],
      "formula": {
        "tex": "q_i=\\exp\\left(-n\\frac{f_i-f_{\\mathrm{best}}}{\\sum_k(f_k-f_{\\mathrm{best}}+\\varepsilon)}\\right)",
        "caption": "力的大小是 q_i q_j 除以距离平方。方向由谁的目标值更小决定：更好者吸引，更差者排斥。"
      }
    },
    {
      "title": "沿合力走到边界以内的随机比例",
      "paragraphs": [
        "移动时先把合力除以它的范数，得到单位方向。步长系数 λ 取自 (0,1)。在方向为正的那一维，位移是 λ 乘单位方向乘 (上界减当前坐标)；方向为负时，乘的是 (当前坐标减下界)。这样一步不会走出盒子，λ=1 时正好走到该方向上的边界。",
        "最好点没有比它更好的吸引源，合力来自所有更差的点的排斥，因此它会被推离种群。论文在受力移动之后还有按坐标的局部搜索。示例改成对当前最好点做一小段逐步缩短的随机搜索，并把历史上最好的点放回种群，避免排斥把吸引子推出记忆。这段局部搜索是额外的，受力公式仍按原文。"
      ]
    },
    {
      "title": "示例的电荷种群",
      "paragraphs": [
        "16 个点，35 代。每代重算电荷和两两合力，全体沿合力移动并截回盒子，再对当前最好点做 12 次初始尺度 0.4、每步乘 0.8 的高斯试探，更好才留下。输出见过的最小平方和。",
        "这段高斯搜索代替论文里的坐标局部搜索，只作用在当前最好点上。若这一代的种群最好值没有超过历史记录，历史最好点会写回最差的位置，使下一轮电荷计算仍能看见它。"
      ]
    }
  ],
  "pros": [
    "吸引和排斥由适应度比较决定，不需要另设一个引力常数的时间表。",
    "步长用剩余到边界的距离缩放，参数 λ 只是 0 到 1 的比例。",
    "电荷对目标值差做指数，最好点附近的相对优势会被放大。"
  ],
  "cons": [
    "合力是两两计算，点数增加时每代代价按平方增长。",
    "最好点只受排斥，若不把历史最好点放回或做局部搜索，吸引子会离开已经找到的位置。"
  ],
  "pitfalls": [
    {
      "title": "所有点都只吸引、不排斥",
      "detail": "那就变成全体朝最好点收缩，失去类电磁里「差解把别人推开」的部分。比自己差的点必须贡献斥力。"
    },
    {
      "title": "移动步长用固定欧氏长度",
      "detail": "论文的步长是边界剩余距离的一个随机比例。固定长度要么走不出盒子的尺度，要么直接越界。"
    }
  ],
  "knobs": [
    {
      "name": "种群规模",
      "hint": "16。再大时两两合力更细，但每代评价和距离计算都变贵。"
    },
    {
      "name": "局部搜索的步数",
      "hint": "12 次，尺度从 0.4 乘 0.8。这不是原文的坐标搜索，只用来在受力之后把最好点再磨一磨。"
    }
  ],
  "python": [
    {
      "filename": "electromagnetism.py",
      "caption": "二维球函数上的类电磁机制。电荷按相对最好解计算，沿合力方向按边界剩余距离移动，并带一段短随机局部搜索。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(26)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T, LS = 16, 35, 12\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nbest_x = X[int(np.argmin(fit))].copy()\nfor _ in range(T):\n    fbest = float(fit.min())\n    denom = float(np.sum(fit - fbest)) + 1e-12\n    q = np.exp(-dim * (fit - fbest) / denom)\n    force = np.zeros_like(X)\n    for i in range(N):\n        for j in range(N):\n            if i == j:\n                continue\n            diff = X[j] - X[i]\n            dist2 = float(np.dot(diff, diff)) + 1e-12\n            mag = q[i] * q[j] / dist2\n            if fit[j] < fit[i]:\n                force[i] += diff * mag\n            else:\n                force[i] -= diff * mag\n    for i in range(N):\n        norm = float(np.linalg.norm(force[i]))\n        if norm < 1e-18:\n            continue\n        direction = force[i] / norm\n        lam = float(rng.random())\n        trialx = X[i].copy()\n        for d in range(dim):\n            if direction[d] > 0.0:\n                trialx[d] = trialx[d] + lam * direction[d] * (hi - trialx[d])\n            else:\n                trialx[d] = trialx[d] + lam * direction[d] * (trialx[d] - lo)\n        X[i] = np.clip(trialx, lo, hi)\n        fit[i] = f(X[i])\n    bi = int(np.argmin(fit))\n    step = 0.4\n    for _s in range(LS):\n        trialx = np.clip(X[bi] + rng.normal(scale=step, size=dim), lo, hi)\n        val = f(trialx)\n        if val < fit[bi]:\n            X[bi] = trialx\n            fit[bi] = val\n        step *= 0.8\n    if float(fit.min()) < best:\n        best = float(fit.min())\n        best_x = X[int(np.argmin(fit))].copy()\n    else:\n        worst = int(np.argmax(fit))\n        X[worst] = best_x.copy()\n        fit[worst] = best\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gravitational",
    "optics-inspired",
    "equilibrium"
  ],
  "sources": [
    "Birbil, Ş. İ., Fang, S.-C. An electromagnetism-like mechanism for global optimization. Journal of Global Optimization, 2003."
  ]
},
{
  "id": "symbiotic",
  "name": "共生生物搜索",
  "nameEn": "Symbiotic Organisms Search",
  "summary": "互利共生让两个个体一起朝最好解移动，偏利共生只移动一方，寄生则随机改写若干维，更好才替换宿主。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous",
    "constrained"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "共生生物搜索",
    "SOS",
    "symbiotic organisms search"
  ],
  "principle": [
    {
      "title": "互利共生使用双方的平均",
      "paragraphs": [
        "对个体 i，随机另选 j。互利向量是两者位置的平均。利益因子 BF 各自独立取 1 或 2。i 的候选等于自己加上 (0,1) 随机向量乘 (最好解减互利向量乘 BF1)，j 的候选用 BF2 做同样的事。两个候选分别评价，谁变好谁被接受，另一方可以保持不动。",
        "最好解在每次成功替换后立即更新，后面的共生关系使用新的最好个体。互利阶段没有步长参数，随机性只在 (0,1) 向量和 BF 的两种取值里。"
      ],
      "formula": {
        "tex": "x_i'=x_i+r(x_{\\mathrm{best}}-M\\cdot\\mathrm{BF}_1),\\quad M=\\frac{x_i+x_j}{2}",
        "caption": "BF 为 1 或 2。j 的更新把 BF1 换成 BF2，r 另行抽取。偏利共生不使用互利向量。"
      }
    },
    {
      "title": "偏利共生和寄生",
      "paragraphs": [
        "偏利共生再随机选一个其他个体 j，只移动 i：候选等于 i 加上 (-1,1) 上的随机向量乘 (最好解减 j)。j 完全不变。变好才接受 i。这一步让 i 利用 j 的位置当参照，而不是利用两者的平均。",
        "寄生从 i 复制一个寄生物，随机选择至少一维，在那些维上重新均匀抽样。寄生物与 j 比较，若寄生物的目标值更小，就替换 j，i 自己保留。寄生是唯一会把坐标直接换成盒子里新随机数的阶段，用来引入当前种群里没有的数值。"
      ]
    },
    {
      "title": "示例的生态循环",
      "paragraphs": [
        "20 个生物，30 代。每代对每个 i 依次做互利、偏利和寄生，三次都把候选截回盒子。输出种群达到过的最小平方和。三种关系都实现了，没有省掉寄生阶段。",
        "互利阶段的利益因子每次在 1 和 2 之间重抽，偏利阶段的随机系数取自 (-1, 1)，寄生阶段至少改写一个坐标。最好生物在任何一次接受之后立即更新，供同代后面的个体使用。"
      ]
    }
  ],
  "pros": [
    "三种关系依次使用全局最好、另一个个体和随机坐标，信息来源不同。",
    "除了种群规模，没有学习率或惯性需要标定。",
    "寄生只改随机维度，其余坐标保持宿主已经有的结构。"
  ],
  "cons": [
    "互利和偏利都朝当前最好解移动，多峰时两个阶段会一起挤向同一个点。",
    "BF 只有 1 和 2 两档。对尺度很敏感的问题，这两档可能都太大或都太小。"
  ],
  "pitfalls": [
    {
      "title": "互利阶段只更新 i",
      "detail": "公式对 i 和 j 各写一次。只更新一方就变成了偏利共生，互利向量没有让双方都受益。"
    },
    {
      "title": "寄生用高斯小扰动代替整维重抽",
      "detail": "寄生阶段是在选中的维度上重新均匀取样，步长可以跨过整个盒子。小高斯扰动是另一种邻域，不是这个算子。"
    }
  ],
  "knobs": [
    {
      "name": "种群规模",
      "hint": "20。每个个体每代触发三次评价，预算大约是规模乘代数的三倍。"
    },
    {
      "name": "寄生改写的维数",
      "hint": "在 1 到维数之间均匀选取。二维里经常只改一维，另一维保持原值。"
    }
  ],
  "python": [
    {
      "filename": "symbiotic_organisms.py",
      "caption": "二维球函数上的 SOS。互利共生、偏利共生和寄生三种关系每代对每个个体各做一次。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(27)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T = 20, 30\nX = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nfor _ in range(T):\n    best_x = X[int(np.argmin(fit))].copy()\n    for i in range(N):\n        j = int(rng.integers(N - 1))\n        if j >= i:\n            j += 1\n        mutual = 0.5 * (X[i] + X[j])\n        BF1 = float(rng.integers(1, 3))\n        BF2 = float(rng.integers(1, 3))\n        new_i = np.clip(X[i] + rng.random(dim) * (best_x - mutual * BF1), lo, hi)\n        new_j = np.clip(X[j] + rng.random(dim) * (best_x - mutual * BF2), lo, hi)\n        vi, vj = f(new_i), f(new_j)\n        if vi < fit[i]:\n            X[i] = new_i\n            fit[i] = vi\n        if vj < fit[j]:\n            X[j] = new_j\n            fit[j] = vj\n        if min(fit[i], fit[j]) < best:\n            best = float(min(fit[i], fit[j]))\n            best_x = X[i].copy() if fit[i] <= fit[j] else X[j].copy()\n        j = int(rng.integers(N - 1))\n        if j >= i:\n            j += 1\n        new_i = np.clip(X[i] + rng.uniform(-1.0, 1.0, size=dim) * (best_x - X[j]), lo, hi)\n        vi = f(new_i)\n        if vi < fit[i]:\n            X[i] = new_i\n            fit[i] = vi\n            if vi < best:\n                best = float(vi)\n                best_x = new_i.copy()\n        j = int(rng.integers(N - 1))\n        if j >= i:\n            j += 1\n        parasite = X[i].copy()\n        nmut = int(rng.integers(1, dim + 1))\n        dims = rng.choice(dim, size=nmut, replace=False)\n        parasite[dims] = rng.uniform(lo, hi, size=nmut)\n        vp = f(parasite)\n        if vp < fit[j]:\n            X[j] = parasite\n            fit[j] = vp\n            if vp < best:\n                best = float(vp)\n                best_x = parasite.copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "imperialist",
    "tlbo",
    "jaya"
  ],
  "sources": [
    "Cheng, M.-Y., Prayogo, D. Symbiotic organisms search: A new metaheuristic optimization algorithm. Computers & Structures, 2014."
  ]
},
{
  "id": "equilibrium",
  "name": "平衡优化器",
  "nameEn": "Equilibrium Optimizer",
  "summary": "平衡池保存四个最好浓度和它们的平均。每个粒子随机抽一个平衡态，用指数项 F 和生成率 G 更新浓度。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "平衡优化器",
    "EO",
    "equilibrium optimizer"
  ],
  "principle": [
    {
      "title": "平衡池和指数项",
      "paragraphs": [
        "平衡池里有当前见过的四个最好浓度，再加上这四个的算术平均，共五个候选。每个粒子每次更新随机抽其中一个当作 Ceq。时间项 t 等于 (1 减 iter/T) 的 (a2 乘 iter/T) 次方，a2 取 1。迭代比例越大，t 越小。",
        "F 等于 a1 乘 sign(r 减 0.5) 再乘 (exp(负的 λ 乘 t) 减 1)，a1 取 2。λ 按维独立取自 (0,1)，并避开 0，以免后面除以 λ。r 小于 0.5 时符号取负，否则取正，避免随机数恰好等于 0.5 时符号变成 0、整次更新停住。"
      ],
      "formula": {
        "tex": "F=a_1\\mathrm{sign}(r-0.5)\\left(e^{-\\lambda t}-1\\right),\\quad t=\\left(1-\\frac{\\mathrm{iter}}{T}\\right)^{a_2\\mathrm{iter}/T}",
        "caption": "a1=2，a2=1。生成率 G 还要乘上 GCP，GCP 在 r2 不小于 0.5 时为 0.5 r1，否则为 0。"
      }
    },
    {
      "title": "生成率把平衡态和当前浓度混在一起",
      "paragraphs": [
        "GCP 以一半概率为 0，另一半为 0.5 乘一个 (0,1) 随机数。G0 等于 GCP 乘 (Ceq 减 λ 乘当前浓度)，G 等于 G0 乘 F。新浓度等于 Ceq 加上 (当前浓度减 Ceq) 乘 F，再加上 G 除以 (λ 乘 V) 再乘 (1 减 F)。控制体积 V 取 1。",
        "这个更新总是写回粒子，不要求新浓度立刻更好。平衡池则另行维护：新浓度若优于池中最差的一个，就替换那个位置。历史最好值来自池，而不是来自可能已经被改写的当前种群。"
      ]
    },
    {
      "title": "示例的浓度",
      "paragraphs": [
        "20 个粒子，迭代从 1 到 40，使最后一代的 iter/T 等于 1、时间项为 0、F 为 0，粒子被设到抽中的平衡态上。位置截回盒子。输出平衡池里的最小平方和。",
        "初始池取第一代里最好的四个浓度。之后只要新浓度进入前四，就替换池中当前最差的成员，并在下一轮重新计算这四个的平均。λ 抽在 0.001 和 1 之间，保证生成率项的除法有定义。"
      ]
    }
  ],
  "pros": [
    "平衡池同时保留四个最好点和它们的平均，不只有一个全局最好解。",
    "GCP 有一半时间为 0，生成率随机关闭，更新退回到只由 F 混合的形式。",
    "a1、a2、V 在论文里给了确定值，示例按 2、1、1 使用。"
  ],
  "cons": [
    "更新不贪婪，粒子可能离开自己已经很好的位置，必须靠平衡池记住好浓度。",
    "λ 接近 0 时 G 除以 λ 会很大。示例把 λ 限制在 0.001 以上。"
  ],
  "pitfalls": [
    {
      "title": "平衡池只有一个最好解",
      "detail": "平均候选和另外三个好浓度都没有了，算法退化为围绕单点的指数混合。池里应有四个最好浓度再加它们的平均。"
    },
    {
      "title": "λ 允许取 0",
      "detail": "生成率项要除以 λV。λ 为 0 时更新无定义。应在 (0,1) 里抽取并远离 0。"
    }
  ],
  "knobs": [
    {
      "name": "a1 与 a2",
      "hint": "按论文取 2 和 1。a1 放大 F 的幅度，a2 决定时间项衰减的形状。"
    },
    {
      "name": "平衡池大小",
      "hint": "四个最好浓度是论文设定。再加平均之后，每次有五个 Ceq 可抽。"
    }
  ],
  "python": [
    {
      "filename": "equilibrium_optimizer.py",
      "caption": "二维球函数上的平衡优化器。池中四个最好浓度加平均，a1=2，a2=1，V=1，GCP 以 0.5 为界。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(28)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T = 20, 40\na1, a2, V = 2.0, 1.0, 1.0\nC = rng.uniform(lo, hi, size=(N, dim))\nfit = np.array([f(x) for x in C])\norder = np.argsort(fit)[:4]\npool = [C[i].copy() for i in order]\npool_fit = [float(fit[i]) for i in order]\nbest = min(pool_fit)\nfor t in range(1, T + 1):\n    t_var = (1.0 - t / T) ** (a2 * t / T)\n    avg = np.mean(np.vstack(pool), axis=0)\n    cands = pool + [avg]\n    for i in range(N):\n        Ceq = cands[int(rng.integers(5))]\n        lam = rng.uniform(1e-3, 1.0, size=dim)\n        r = rng.random(dim)\n        sign = np.where(r >= 0.5, 1.0, -1.0)\n        F = a1 * sign * (np.exp(-lam * t_var) - 1.0)\n        r1 = rng.random(dim)\n        r2 = rng.random(dim)\n        GCP = np.where(r2 >= 0.5, 0.5 * r1, 0.0)\n        G0 = GCP * (Ceq - lam * C[i])\n        G = G0 * F\n        Cnew = Ceq + (C[i] - Ceq) * F + G / (lam * V) * (1.0 - F)\n        Cnew = np.clip(Cnew, lo, hi)\n        val = f(Cnew)\n        C[i] = Cnew\n        fit[i] = val\n        worst_p = int(np.argmax(pool_fit))\n        if val < pool_fit[worst_p]:\n            pool[worst_p] = Cnew.copy()\n            pool_fit[worst_p] = float(val)\n    best = min(best, float(min(pool_fit)))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "electromagnetism",
    "chemical-reaction",
    "wind-driven"
  ],
  "sources": [
    "Faramarzi, A., Heidarinejad, M., Stephens, B., Mirjalili, S. Equilibrium optimizer: A novel optimization algorithm. Knowledge-Based Systems, 2020."
  ]
},
{
  "id": "wind-driven",
  "name": "风驱动优化",
  "nameEn": "Wind Driven Optimization",
  "summary": "气压最低的气块排名为 1。速度保留一部分惯性，减去指向原点的重力，再加上气压梯度和来自另一维的科氏项。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "风驱动优化",
    "WDO",
    "wind driven"
  ],
  "principle": [
    {
      "title": "四项速度",
      "paragraphs": [
        "每代按目标值升序排名，最好的气块排名是 1，排名数字越大气压越高。速度更新有四项： (1 减 α) 乘旧速度是摩擦后的惯性；减 g 乘位置是重力，方向指向坐标原点；绝对值(1 减 1/排名) 乘 RT 乘 (最好位置减自己) 是气压梯度，排名为 1 时这一项系数是 0；c 乘另一维速度再除以排名是科氏力。",
        "系数按 Bayraktar 等人用在天线问题上的一组取值：α=0.4，g=0.2，RT=3，c=0.4。二维里另一维就是剩下的那一个速度分量，使用更新前的速度，避免同一条式子里串进刚刚算完的新分量。"
      ],
      "formula": {
        "tex": "u=(1-\\alpha)u-gx+\\left|1-\\frac{1}{i}\\right|RT(x^\\star-x)+\\frac{c\\,u_{\\mathrm{other}}}{i}",
        "caption": "i 是排名，1 最好。x 星是当前气压最低的位置。重力项 -gx 指向原点，不是指向 x 星。"
      }
    },
    {
      "title": "重力指向原点，速度要截断",
      "paragraphs": [
        "气压梯度才把气块拉向当前最好解，而且最好的那个气块不受这项力。重力 -g x 始终指向坐标原点。在原点为最小值的球函数上，重力和最优位置重合，会帮助全体气块向原点加速；若最优不在原点，重力仍然把坐标往回拉，需要靠气压梯度对抗。",
        "速度的每个分量限制在正负 vmax 之间，vmax 取盒宽的 0.3。位置再加上速度后截回盒子。不限制速度时，RT=3 的梯度项会在几步内把气块推到边界外，之后每一步都被截断在墙上。"
      ]
    },
    {
      "title": "示例的气块",
      "paragraphs": [
        "25 个气块，初始速度在正负 vmax 内均匀抽取，迭代 60 次。每代重新排名、更新速度和位置，并记下更低的气压。输出见过的最小平方和。",
        "二维科氏项通过把速度向量滚动一格实现，每个分量使用另一个分量的旧速度。重力把坐标拉向原点，气压梯度再把非最优气块拉向当前最好位置，两者在这个球函数上方向一致。"
      ]
    }
  ],
  "pros": [
    "排名把适应度变成无量纲的名次，气压项不直接除以目标值。",
    "科氏项把另一维的速度耦进来，二维上两个坐标的更新不再独立。",
    "摩擦、重力、梯度和科氏四项的系数都有论文里的常用数值。"
  ],
  "cons": [
    "重力指向坐标原点，最优不在原点时这项是系统性的偏差。",
    "排名为 1 的气块没有气压梯度，只靠摩擦、重力和科氏力移动，可能离开已经找到的最好位置。"
  ],
  "pitfalls": [
    {
      "title": "把重力写成朝向最好解",
      "detail": " -g x 的 x 是气块自己的坐标，力指向原点。朝向最好解的是带排名系数的气压梯度项。"
    },
    {
      "title": "科氏力使用同一维的速度",
      "detail": "另一维才产生转向。二维里应使用另一个分量；用自己的速度只会再加一项惯性。"
    }
  ],
  "knobs": [
    {
      "name": "α、g、RT、c",
      "hint": "0.4、0.2、3、0.4。RT 放大气压梯度，是步长最敏感的一个。"
    },
    {
      "name": "vmax",
      "hint": "盒宽的 0.3。再大时气块容易贴边；再小则气压项经常被截掉，排名几乎不起作用。"
    }
  ],
  "python": [
    {
      "filename": "wind_driven.py",
      "caption": "二维球函数上的风驱动优化。α=0.4，g=0.2，RT=3，c=0.4，速度限制在盒宽的 0.3 倍。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(29)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nN, T = 25, 60\nalpha, g, RT, c = 0.4, 0.2, 3.0, 0.4\nvmax = 0.3 * (hi - lo)\nX = rng.uniform(lo, hi, size=(N, dim))\nU = rng.uniform(-vmax, vmax, size=(N, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nbest_x = X[int(np.argmin(fit))].copy()\nfor _ in range(T):\n    order = np.argsort(fit)\n    rank = np.empty(N, dtype=float)\n    rank[order] = np.arange(1, N + 1)\n    for i in range(N):\n        u_other = np.roll(U[i], 1)\n        coeff = abs(1.0 - 1.0 / rank[i]) * RT\n        U[i] = (1.0 - alpha) * U[i] - g * X[i] + coeff * (best_x - X[i]) + c * u_other / rank[i]\n        U[i] = np.clip(U[i], -vmax, vmax)\n        X[i] = np.clip(X[i] + U[i], lo, hi)\n        fit[i] = f(X[i])\n    if float(fit.min()) < best:\n        best = float(fit.min())\n        best_x = X[int(np.argmin(fit))].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "equilibrium",
    "water-cycle",
    "gravitational"
  ],
  "sources": [
    "Bayraktar, Z., Komurcu, M., Werner, D. H. Wind driven optimization (WDO): A novel nature-inspired optimization algorithm and its application to electromagnetics. IEEE Antennas and Propagation Society International Symposium, 2010."
  ]
}
];
