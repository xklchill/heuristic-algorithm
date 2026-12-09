import type { Algorithm } from "../types";

export const multiAlgorithms: Algorithm[] = [
{
  "id": "nsga2",
  "name": "NSGA-II",
  "nameEn": "Non-dominated Sorting Genetic Algorithm II",
  "summary": "用快速非支配排序和拥挤距离同时维护一组互不支配的解，让前沿既往前推、又沿前沿铺开。",
  "family": "多目标进化",
  "tasks": [
    "multi",
    "continuous",
    "feature"
  ],
  "libraries": [
    "pymoo",
    "纯 NumPy"
  ],
  "aliases": [
    "NSGA-II",
    "非支配排序",
    "拥挤距离"
  ],
  "principle": [
    {
      "title": "非支配排序",
      "paragraphs": [
        "最小化两个及以上目标时，解 a 支配解 b，是指 a 的每个目标都不比 b 差，而且至少有一个严格更好。第一层前沿是不被任何人支配的解，拿掉它们之后的第一层是第二层，依此类推。",
        "NSGA-II 用快速非支配排序把种群分成这些层。选择时层号小的优先。同一层里再比拥挤距离：邻居在目标空间里离得越远，越应该留下，这样前沿不会挤成一个点。"
      ],
      "formula": {
        "tex": "a \\prec b \\iff \\forall k\\ f_k(a)\\le f_k(b)\\ \\mathrm{and}\\ \\exists k\\ f_k(a)<f_k(b)",
        "caption": "层号小优先；同一层拥挤距离大的优先。"
      }
    },
    {
      "title": "精英和环境选择",
      "paragraphs": [
        "父代和子代合成 2N 个个体，一起排序，按层填满下一代的 N 个位子。临界层放不下时，按拥挤距离从大到小截断。所以当前最好的非支配解不会被一次糟糕的交叉冲掉。",
        "连续变量上，Deb 用模拟二进制交叉和多项式变异。示例为了短，用均匀交叉加高斯变异，选择和环境选择仍是 NSGA-II。问题是 ZDT1，前沿是凸的，加权和也能碰到，但算法本身不依赖凸性。"
      ]
    },
    {
      "title": "示例看超体积",
      "paragraphs": [
        "种群 24，进化 30 代，决策变量 6 维，目标 2 个。最后取非支配解，相对参考点 (1.1, 1.1) 算二维超体积。超体积越大，前沿越靠外、铺得越开。打印这个超体积。"
      ]
    }
  ],
  "pros": [
    "两个目标上又快又能铺开前沿，是多目标的默认遗传算法。",
    "精英保留让好的非支配解不会丢。",
    "拥挤距离不需要设置权重。"
  ],
  "cons": [
    "目标一多，几乎全体互不支配，排序失去压力。",
    "拥挤距离在三个以上目标上不如参考点或超体积。"
  ],
  "pitfalls": [
    {
      "title": "用加权和的一个点代替前沿",
      "detail": "凹陷的那段加权和到不了。NSGA-II 要报告的是一组解。"
    },
    {
      "title": "拥挤距离在边界上设成 0",
      "detail": "边界点应视为最不拥挤，否则前沿的两端会被截掉。"
    }
  ],
  "knobs": [
    {
      "name": "种群大小",
      "hint": "至少要能沿前沿放下几十个点。两个目标常用 40 到 100。"
    },
    {
      "name": "交叉和变异",
      "hint": "SBX 与多项式变异是原论文的搭配。高斯变异要单独限制步长。"
    }
  ],
  "python": [
    {
      "filename": "nsga2.py",
      "caption": "ZDT1 上的 NSGA-II。非支配排序加拥挤距离，输出相对 (1.1, 1.1) 的超体积。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(0)\n\ndef objectives(x):\n    f1 = x[0]\n    g = 1 + 9 * np.sum(x[1:]) / (len(x) - 1)\n    f2 = g * (1 - np.sqrt(f1 / g))\n    return np.array([f1, f2])\n\ndef dominates(a, b):\n    return np.all(a <= b) and np.any(a < b)\n\ndef sort_fronts(fits):\n    n = len(fits)\n    dominated = [[] for _ in range(n)]\n    rank_count = np.zeros(n, dtype=int)\n    fronts = [[]]\n    for i in range(n):\n        for j in range(n):\n            if dominates(fits[i], fits[j]):\n                dominated[i].append(j)\n            elif dominates(fits[j], fits[i]):\n                rank_count[i] += 1\n        if rank_count[i] == 0:\n            fronts[0].append(i)\n    k = 0\n    while fronts[k]:\n        nxt = []\n        for i in fronts[k]:\n            for j in dominated[i]:\n                rank_count[j] -= 1\n                if rank_count[j] == 0:\n                    nxt.append(j)\n        k += 1\n        fronts.append(nxt)\n    return fronts[:-1]\n\ndef crowding(fits, front):\n    m = len(front)\n    dist = np.zeros(m)\n    if m <= 2:\n        dist[:] = np.inf\n        return dist\n    arr = np.array([fits[i] for i in front])\n    for t in range(arr.shape[1]):\n        order = np.argsort(arr[:, t])\n        dist[order[0]] = dist[order[-1]] = np.inf\n        span = arr[order[-1], t] - arr[order[0], t]\n        if span <= 1e-12:\n            continue\n        for k in range(1, m - 1):\n            dist[order[k]] += (arr[order[k + 1], t] - arr[order[k - 1], t]) / span\n    return dist\n\ndim, pop = 6, 24\nX = rng.random((pop, dim))\nfor _ in range(30):\n    fits = [objectives(x) for x in X]\n    child = []\n    while len(child) < pop:\n        group = rng.choice(pop, size=2, replace=False)\n        winner = group[0] if dominates(fits[group[0]], fits[group[1]]) else group[int(rng.integers(0, 2))]\n        y = X[winner].copy()\n        j = int(rng.integers(0, dim))\n        y[j] = np.clip(y[j] + rng.normal(scale=0.1), 0, 1)\n        child.append(y)\n    union = np.vstack([X, child])\n    ufit = [objectives(x) for x in union]\n    fronts = sort_fronts(ufit)\n    nxt = []\n    for front in fronts:\n        if len(nxt) + len(front) <= pop:\n            nxt.extend(front)\n        else:\n            dist = crowding(ufit, front)\n            order = np.argsort(-dist)\n            nxt.extend([front[i] for i in order[: pop - len(nxt)]])\n            break\n    X = union[nxt]\n\nfinal = [objectives(x) for x in X]\nfronts = sort_fronts(final)\nfront = [final[i] for i in fronts[0]]\nfront = sorted(front, key=lambda p: p[0])\nref = np.array([1.1, 1.1])\nhv = 0.0\nfor i, p in enumerate(front):\n    nxt = front[i + 1][0] if i + 1 < len(front) else ref[0]\n    hv += max(0.0, nxt - p[0]) * max(0.0, ref[1] - p[1])\nprint(\"best\", round(hv, 6))\n"
    }
  ],
  "related": [
    "spea2",
    "moead",
    "genetic-algorithm"
  ],
  "sources": [
    "Deb, K., Pratap, A., Agarwal, S., Meyarivan, T. A fast and elitist multiobjective genetic algorithm: NSGA-II. IEEE Transactions on Evolutionary Computation, 2002."
  ]
},
{
  "id": "spea2",
  "name": "SPEA2",
  "nameEn": "Strength Pareto Evolutionary Algorithm 2",
  "summary": "用强度值加上近邻密度给每个解打分，环境选择把非支配解放进档案，并用截断保持档案大小。",
  "family": "多目标进化",
  "tasks": [
    "multi",
    "continuous"
  ],
  "libraries": [
    "pymoo",
    "纯 NumPy"
  ],
  "aliases": [
    "SPEA2",
    "强度帕累托"
  ],
  "principle": [
    {
      "title": "强度和原始适应度",
      "paragraphs": [
        "一个解的强度 S 是它支配的其他解的个数。原始适应度 R 是所有支配它的解的强度之和。不被任何人支配的解，R = 0。支配别人越多的解，会把更大的 R 加到被它支配的解上，所以差解的惩罚更重。",
        "只看 R 时，非支配解之间分不出高下。SPEA2 再加密度：到第 k 近邻的距离的倒数。靠得越近，密度项越大，适应度越差。总适应度是 R 加密度，越小越好。"
      ],
      "formula": {
        "tex": "F(i)=R(i)+\\frac{1}{\\sigma_i^k+2}",
        "caption": "σ 是到第 k 近邻的距离。加 2 是为了密度项小于 1，不至于压过强度的整数部分。"
      }
    },
    {
      "title": "档案截断",
      "paragraphs": [
        "环境选择先把适应度小于 1 的非支配解放进档案。档案不够种群大小，就按适应度补支配解；档案太大，就反复删掉距离最近的那个，让前沿变稀。这和 NSGA-II 用拥挤距离截断临界层是同一意图，规则不同。",
        "示例在 ZDT1 上维护一个小档案，交叉用高斯扰动。打印档案相对 (1.1, 1.1) 的超体积。"
      ]
    },
    {
      "title": "和 NSGA-II",
      "paragraphs": [
        "两个算法都是精英多目标遗传算法。NSGA-II 的排序和拥挤距离写在同一次环境选择里；SPEA2 把强度和密度合成一个标量，再用档案截断。两个目标、种群不大时，两者通常都能铺开 ZDT1。目标很多时，两者都会变钝。"
      ]
    }
  ],
  "pros": [
    "强度把「支配了多少差解」写进适应度，选择压力明确。",
    "档案大小固定，输出的前沿规模可控。",
    "密度用第 k 近邻，比只看最近邻稳一点。"
  ],
  "cons": [
    "每代要算两两支配和距离，比 NSGA-II 的排序贵。",
    "截断反复找最近点，档案大时是额外开销。"
  ],
  "pitfalls": [
    {
      "title": "密度不加常数",
      "detail": "距离很小时倒数爆炸，一个孤立点和一个普通点的适应度不再可比。"
    },
    {
      "title": "档案只进不出",
      "detail": "非支配解越来越多，密度项失效，输出不再是固定规模的前沿。"
    }
  ],
  "knobs": [
    {
      "name": "档案大小",
      "hint": "通常等于种群大小。想要更密的前沿就加大。"
    },
    {
      "name": "k",
      "hint": "第 k 近邻，原文常用 k = sqrt(种群+档案)。"
    }
  ],
  "python": [
    {
      "filename": "spea2.py",
      "caption": "ZDT1 上的小型 SPEA2。适应度是强度和加上近邻密度，档案按距离截断，输出超体积。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(1)\n\ndef objectives(x):\n    f1 = float(x[0])\n    g = 1 + 9 * np.sum(x[1:]) / (len(x) - 1)\n    return np.array([f1, g * (1 - np.sqrt(f1 / g))])\n\ndef dominates(a, b):\n    return np.all(a <= b) and np.any(a < b)\n\ndim, pop = 6, 20\nX = rng.random((pop, dim))\nfor _ in range(20):\n    fits = np.array([objectives(x) for x in X])\n    strength = np.zeros(pop)\n    for i in range(pop):\n        strength[i] = sum(dominates(fits[i], fits[j]) for j in range(pop))\n    raw = np.zeros(pop)\n    for i in range(pop):\n        raw[i] = sum(strength[j] for j in range(pop) if dominates(fits[j], fits[i]))\n    dist = np.linalg.norm(fits[:, None, :] - fits[None, :, :], axis=2)\n    np.fill_diagonal(dist, np.inf)\n    knn = np.sort(dist, axis=1)[:, 2]\n    fitness = raw + 1 / (knn + 2)\n    order = np.argsort(fitness)[:pop]\n    # 子代：从适应度最好的一半里扰动\n    parents = X[order[: pop // 2]]\n    kids = []\n    while len(kids) < pop:\n        base = parents[int(rng.integers(0, len(parents)))].copy()\n        j = int(rng.integers(0, dim))\n        base[j] = np.clip(base[j] + rng.normal(scale=0.12), 0, 1)\n        kids.append(base)\n    union_x = np.vstack([X[order], kids])\n    union_f = np.array([objectives(x) for x in union_x])\n    nd = [i for i in range(len(union_x)) if not any(dominates(union_f[j], union_f[i]) for j in range(len(union_x)) if j != i)]\n    if len(nd) > pop:\n        sub = union_f[nd]\n        d = np.linalg.norm(sub[:, None, :] - sub[None, :, :], axis=2)\n        np.fill_diagonal(d, np.inf)\n        chosen = nd[:]\n        while len(chosen) > pop:\n            sub_i = [chosen.index(c) for c in chosen]\n            dd = d[np.ix_(range(len(chosen)), range(len(chosen)))]\n            victim = int(np.argmin(dd.min(axis=1)))\n            chosen.pop(victim)\n        X = union_x[chosen]\n    else:\n        rest = [i for i in range(len(union_x)) if i not in nd]\n        rest = sorted(rest, key=lambda i: union_f[i].sum())\n        X = union_x[nd + rest[: pop - len(nd)]]\nfinal = [objectives(x) for x in X]\nfront = [p for i, p in enumerate(final) if not any(dominates(final[j], p) for j in range(len(final)) if j != i)]\nfront = sorted(front, key=lambda p: p[0])\nref = np.array([1.1, 1.1])\nhv = 0.0\nfor i, p in enumerate(front):\n    nxt = front[i + 1][0] if i + 1 < len(front) else ref[0]\n    hv += max(0.0, float(nxt - p[0])) * max(0.0, float(ref[1] - p[1]))\nprint(\"best\", round(hv, 6))\n"
    }
  ],
  "related": [
    "nsga2",
    "moead"
  ],
  "sources": [
    "Zitzler, E., Laumanns, M., Thiele, L. SPEA2: Improving the strength Pareto evolutionary algorithm. TIK-Report 103, ETH Zürich, 2001."
  ]
},
{
  "id": "moead",
  "name": "MOEA/D",
  "nameEn": "Multiobjective Evolutionary Algorithm Based on Decomposition",
  "summary": "用一组权重把多目标拆成标量子问题，每个子问题只和权重相近的邻居交换信息。",
  "family": "多目标进化",
  "tasks": [
    "multi",
    "continuous",
    "large"
  ],
  "libraries": [
    "pymoo",
    "纯 NumPy"
  ],
  "aliases": [
    "MOEA/D",
    "切比雪夫分解",
    "分解多目标"
  ],
  "principle": [
    {
      "title": "切比雪夫标量",
      "paragraphs": [
        "给权重 λ，切比雪夫标量是 $g(x|λ)=\\max_k λ_k |f_k(x)-z_k|$。z 是目前见到的各目标最小值，理想点。把 λ 在单纯形上铺开，每个 λ 对应前沿上的一个方向。优化这个标量，就是把解往该方向推。",
        "加权和只能打到凸前沿的支撑点。切比雪夫对连续前沿，只要权重够密，凹陷的部分也能对应到某个 λ。这是分解和基于支配的本质差别。"
      ],
      "formula": {
        "tex": "g(x\\mid\\lambda,z)=\\max_k \\lambda_k \\lvert f_k(x)-z_k\\rvert",
        "caption": "λ 分量和为 1。某一维权重为 0 时要加一个很小的数，避免该目标完全被忽略。"
      }
    },
    {
      "title": "邻居更新",
      "paragraphs": [
        "子问题 i 的邻居是权重与 λ_i 最接近的 T 个。产生一个新解后，不只替换 i，而是看它能否改进邻居的标量。好的遗传信息沿权重空间传开，而不是只在目标空间里做非支配比较。",
        "示例在二维权重上均匀取点，每个子问题用高斯变异产生新解，理想点用目前的最小值更新。T = 4。"
      ]
    },
    {
      "title": "示例的超体积",
      "paragraphs": [
        "ZDT1，20 个权重，每个权重一个解。进化之后取全体的非支配集，相对 (1.1, 1.1) 计算超体积。权重盖住了从横轴到纵轴的方向，所以两端的解也应该出现。"
      ]
    }
  ],
  "pros": [
    "权重直接对应前沿上的位置，分布可以由权重设计控制。",
    "每个子问题只和少数邻居比较，单代比全种群非支配排序便宜。",
    "目标一多时，分解比纯非支配排序更有选择压力。"
  ],
  "cons": [
    "权重怎么铺，决定了前沿哪些地方有解。",
    "邻域太小，好解传不远；太大，又失去分解的局部性。"
  ],
  "pitfalls": [
    {
      "title": "权重出现 0",
      "detail": "那个目标在标量里消失，子问题会无视它。给每个权重一个小的正下界再归一化。"
    },
    {
      "title": "理想点不更新",
      "detail": "z 停在初始的差位置上，切比雪夫的形状会歪，解被拉向错误的方向。"
    }
  ],
  "knobs": [
    {
      "name": "邻居数 T",
      "hint": "二维前沿上 10 到 20 是常见起点。示例用 4，因为子问题只有 20 个。"
    },
    {
      "name": "标量函数",
      "hint": "切比雪夫最常用。加权和只适合已知凸的前沿。"
    }
  ],
  "python": [
    {
      "filename": "moead.py",
      "caption": "ZDT1 上的 MOEA/D。均匀权重、切比雪夫标量、邻居替换，输出超体积。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\n\ndef objectives(x):\n    f1 = float(x[0])\n    g = 1 + 9 * np.sum(x[1:]) / (len(x) - 1)\n    return np.array([f1, g * (1 - np.sqrt(max(f1, 0) / g))])\n\nnsub, dim, T = 20, 6, 4\nweights = np.array([[i / (nsub - 1), 1 - i / (nsub - 1)] for i in range(nsub)])\nweights = np.maximum(weights, 1e-3)\nweights = weights / weights.sum(axis=1, keepdims=True)\ndist = np.linalg.norm(weights[:, None, :] - weights[None, :, :], axis=2)\nneigh = np.argsort(dist, axis=1)[:, :T]\nX = rng.random((nsub, dim))\nF = np.array([objectives(x) for x in X])\nz = F.min(axis=0)\nfor _ in range(40):\n    for i in range(nsub):\n        y = X[i].copy()\n        j = int(rng.integers(0, dim))\n        y[j] = np.clip(y[j] + rng.normal(scale=0.12), 0, 1)\n        fy = objectives(y)\n        z = np.minimum(z, fy)\n        for nb in neigh[i]:\n            g_old = np.max(weights[nb] * np.abs(F[nb] - z))\n            g_new = np.max(weights[nb] * np.abs(fy - z))\n            if g_new <= g_old:\n                X[nb], F[nb] = y, fy\nfront = []\nfor i in range(nsub):\n    if not any(np.all(F[j] <= F[i]) and np.any(F[j] < F[i]) for j in range(nsub) if j != i):\n        front.append(F[i])\nfront = sorted(front, key=lambda p: p[0])\nref = np.array([1.1, 1.1])\nhv = 0.0\nfor i, p in enumerate(front):\n    nxt = front[i + 1][0] if i + 1 < len(front) else ref[0]\n    hv += max(0.0, float(nxt - p[0])) * max(0.0, float(ref[1] - p[1]))\nprint(\"best\", round(hv, 6))\n"
    }
  ],
  "related": [
    "nsga2",
    "spea2"
  ],
  "sources": [
    "Zhang, Q., Li, H. MOEA/D: a multiobjective evolutionary algorithm based on decomposition. IEEE Transactions on Evolutionary Computation, 2007."
  ]
}
];
