import type { Algorithm } from "../types";

export const otherAlgorithms: Algorithm[] = [
{
  "id": "cross-entropy",
  "name": "交叉熵方法",
  "nameEn": "Cross-Entropy Method",
  "summary": "用参数分布抽一批解，只保留最好的那一部分，把分布更新成更靠近这些精英的参数。",
  "family": "其他元启发式",
  "tasks": [
    "continuous",
    "combinatorial",
    "large"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "交叉熵",
    "CEM",
    "cross-entropy"
  ],
  "principle": [
    {
      "title": "精英上的最大似然",
      "paragraphs": [
        "连续情形下，搜索分布常取对角高斯，参数是均值和各维标准差。每一轮抽 N 个点，留下最好的 ρN 个。新的均值和方差就是这些精英的样本均值和样本方差，再和旧参数做平滑，避免一步收得太死。",
        "这和进化策略都在更新一个高斯。差别是交叉熵不维护个体的谱系，只维护分布参数；选择是分位数截断，不是 (μ, λ) 的逗号选择。Rubinstein 原来用它估计稀有事件概率，后来同一更新用来优化。"
      ],
      "formula": {
        "tex": "\\mu \\leftarrow (1-\\alpha)\\mu + \\alpha \\bar{x}_{\\mathrm{elite}}",
        "caption": "方差同样平滑。α 接近 1 时几乎只信这一轮精英。"
      }
    },
    {
      "title": "组合版本",
      "paragraphs": [
        "旅行商上可以把分布写成「下一座城市」的概率矩阵，精英回路经过的边把对应概率加大，再归一化。那和蚁群的信息素更新很像，来源却是交叉熵的参数估计。示例做连续的对角高斯，目标是球函数。",
        "标准差要有下界。一旦变成 0，分布不再抽样出新点，优化停在当前均值，不管它是不是最优。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "8 维球函数，每轮 40 个样本，保留最好的 8 个，平滑系数 0.7。打印最后一轮均值的函数值。维度升高时，对角高斯仍然便宜，但看不见变量相关，那是 CMA-ES 的协方差要做的事。"
      ]
    }
  ],
  "pros": [
    "更新就是精英的均值和方差，没有交叉和温度。",
    "样本数和精英比例的含义直观。",
    "连续和组合都能写成「更新一个分布」。"
  ],
  "cons": [
    "对角高斯抓不住旋转后的相关方向。",
    "精英太少或平滑太弱时，方差会过早塌掉。"
  ],
  "pitfalls": [
    {
      "title": "方差用总体除以 N 还在精英很少时",
      "detail": "一个精英的方差是 0。至少留几个精英，并给标准差下界。"
    },
    {
      "title": "不平滑",
      "detail": "一轮运气好的精英把均值拉飞，下一轮整个分布跟着跑偏。"
    }
  ],
  "knobs": [
    {
      "name": "精英比例 ρ",
      "hint": "0.1 到 0.2 常见。太大则更新接近整体均值，进步慢。"
    },
    {
      "name": "平滑 α",
      "hint": "0.5 到 0.9。越小越保守。"
    }
  ],
  "python": [
    {
      "filename": "cross_entropy.py",
      "caption": "8 维球函数。每轮保留最好的两成样本，用它们更新对角高斯的均值和标准差。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(9)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 8\n\nmean = np.zeros(dim)\nstd = np.full(dim, 3.0)\nbest = f(mean)\nfor _ in range(25):\n    samples = rng.normal(mean, std, size=(40, dim))\n    samples = np.clip(samples, lo, hi)\n    values = np.array([f(x) for x in samples])\n    elite = samples[np.argsort(values)[:8]]\n    mean = 0.3 * mean + 0.7 * elite.mean(axis=0)\n    std = 0.3 * std + 0.7 * elite.std(axis=0)\n    std = np.maximum(std, 1e-3)\n    best = min(best, f(mean))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "cma-es",
    "differential-evolution",
    "quantum-pso"
  ],
  "sources": [
    "de Boer, P.-T., Kroese, D. P., Mannor, S., Rubinstein, R. Y. A tutorial on the cross-entropy method. Annals of Operations Research, 2005."
  ]
},
{
  "id": "quantum-pso",
  "name": "量子粒子群",
  "nameEn": "Quantum-behaved Particle Swarm Optimization",
  "summary": "粒子没有速度，位置从以局部吸引子为中心的德尔塔势阱里抽样，吸引子由个体最优和全局最优加权得到。",
  "family": "其他元启发式",
  "tasks": [
    "continuous",
    "large"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "量子粒子群",
    "QPSO",
    "quantum PSO"
  ],
  "principle": [
    {
      "title": "吸引子和势阱",
      "paragraphs": [
        "经典粒子群靠速度把粒子拉向个体最优 p 和全局最优 g。量子粒子群取消速度。每个粒子先算一个局部吸引子 $p = (φ_1 p + φ_2 g)/(φ_1+φ_2)$，再假设粒子处在以该点为中心的德尔塔势阱里，位置由蒙特卡洛反变换抽出来。",
        "Sun、Feng 和 Xu 给出的抽样是：以平均最优 mbest（全体个体最优的坐标平均）为尺度，$x = p \\pm β|mbest-x|\\ln(1/u)$。β 从 1 降到 0.5，收缩这个尺度。"
      ],
      "formula": {
        "tex": "x = p \\pm \\beta \\lvert mbest - x\\rvert \\ln(1/u)",
        "caption": "u 是 (0,1) 上的随机数。正负号各以一半概率选取。"
      }
    },
    {
      "title": "和带速度的粒子群",
      "paragraphs": [
        "没有速度，就不会出现速度上限和惯性互相打架的问题。尺度来自粒子到 mbest 的距离：大家的个体最优越集中，抽样越窄。这也是它容易早熟的地方，mbest 一旦收拢，所有粒子都在一个小井里抽。",
        "示例在二维球函数上跑量子粒子群，β 线性下降。打印最好的函数值。"
      ]
    },
    {
      "title": "实现时的数值",
      "paragraphs": [
        "u 不能取到 0，否则对数发散。距离为 0 时，粒子就站在吸引子上，这一维不再移动。越界后裁回搜索盒，和经典粒子群一样，裁剪要在比较函数值之前做，否则最好值没有意义。"
      ]
    }
  ],
  "pros": [
    "去掉了速度、惯性和速度上限三个旋钮。",
    "尺度随群体收缩，球函数上收敛很快。",
    "和经典粒子群共用 pbest 与 gbest 的定义，便于对照。"
  ],
  "cons": [
    "mbest 一收拢，探索就停，多峰上需要额外的多样性措施。",
    "β 的下降日程仍然要设。"
  ],
  "pitfalls": [
    {
      "title": "u 用了包含 0 的均匀抽样",
      "detail": "对数会变成无穷，位置直接飞出搜索盒。把 u 限制在一个很小的正数以上。"
    },
    {
      "title": "mbest 误用当前位置的平均",
      "detail": "尺度应由个体最优的平均决定，不是这一代位置的平均。"
    }
  ],
  "knobs": [
    {
      "name": "β",
      "hint": "从 1 线性降到 0.5 是原文常用的收缩。"
    },
    {
      "name": "种群大小",
      "hint": "mbest 是平均，粒子太少时尺度估计很噪。"
    }
  ],
  "python": [
    {
      "filename": "qpso.py",
      "caption": "二维球函数。吸引子由个体最优和全局最优合成，位置按势阱公式抽样，β 从 1 降到 0.5。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(11)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 16, 40\nx = rng.uniform(lo, hi, size=(n, dim))\npbest = x.copy()\npval = np.array([f(v) for v in pbest])\ng = pbest[int(np.argmin(pval))].copy()\nbest = float(pval.min())\nfor t in range(iters):\n    beta = 1 - 0.5 * t / iters\n    mbest = pbest.mean(axis=0)\n    for i in range(n):\n        phi = rng.random(dim)\n        attract = phi * pbest[i] + (1 - phi) * g\n        u = rng.uniform(1e-9, 1, size=dim)\n        sign = np.where(rng.random(dim) < 0.5, -1, 1)\n        x[i] = np.clip(attract + sign * beta * np.abs(mbest - x[i]) * np.log(1 / u), lo, hi)\n        val = f(x[i])\n        if val < pval[i]:\n            pbest[i], pval[i] = x[i], val\n        if val < best:\n            g, best = x[i].copy(), val\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "pso",
    "quantum-ga",
    "differential-evolution"
  ],
  "sources": [
    "Sun, J., Feng, B., Xu, W. Particle swarm optimization with particles having quantum behavior. IEEE Congress on Evolutionary Computation, 2004."
  ]
},
{
  "id": "quantum-ga",
  "name": "量子遗传算法",
  "nameEn": "Quantum-inspired Genetic Algorithm",
  "summary": "染色体是一组量子比特。测量得到 0/1 串，再用旋转门把概率振幅转向当前最好解的比特。",
  "family": "其他元启发式",
  "tasks": [
    "combinatorial",
    "feature"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "量子遗传",
    "QGA",
    "量子进化算法"
  ],
  "principle": [
    {
      "title": "振幅而不是比特",
      "paragraphs": [
        "每个基因是一对振幅 (α, β)，$|α|^2$ 是测得 0 的概率，$|β|^2$ 是测得 1 的概率，两者平方和为 1。测量时对每个基因抽一个均匀随机数，小于 $|β|^2$ 就得到 1。一次测量得到一条普通的二进制染色体，用它计算适应度。",
        "更新不交叉这些比特，而对振幅做旋转门。若当前测量不如历史最好，且某一位和最好解不同，就把该量子比特朝最好解的那位转一个小角度。Han 和 Kim 用一张查表决定转角的方向。"
      ],
      "formula": {
        "tex": "\\begin{pmatrix}\\alpha'\\\\\\beta'\\end{pmatrix}=\\begin{pmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{pmatrix}\\begin{pmatrix}\\alpha\\\\\\beta\\end{pmatrix}",
        "caption": "θ 的符号由当前位、最好位和谁更优决定。示例用固定的小角度。"
      }
    },
    {
      "title": "示例是 One-Max",
      "paragraphs": [
        "20 个比特，目标是 1 的个数。这是量子遗传算法原文用来说明组合优化的那类问题：测量得到二进制串，旋转门把振幅推向全 1。打印的是还差多少个 1，0 表示已经全 1。",
        "它不是在量子计算机上运行。量子比特只是一种带概率的编码，测量和旋转都是普通的浮点运算。特征选择可以把 1 解释成选中该特征，适应度换成验证误差。"
      ]
    },
    {
      "title": "和二进制遗传算法",
      "paragraphs": [
        "二进制遗传算法直接交叉比特串。量子遗传算法更新的是概率振幅，同一条染色体可以测量出不同的串。种群可以很小。示例用 8 条量子染色体，每代都重新测量后再旋转。读的时候把这一段和同页公式对着看。"
      ]
    }
  ],
  "pros": [
    "一条量子染色体能表示很多二进制串，种群可以很小。",
    "旋转门把搜索集中到当前最好解的比特模式上。",
    "适合 0/1 的特征选择和背包。"
  ],
  "cons": [
    "转角的查表要跟着「谁更好」来定，写反了会远离最优。",
    "测量引入噪声，同一条染色体的适应度每次不同。"
  ],
  "pitfalls": [
    {
      "title": "旋转后忘记归一化",
      "detail": "α、β 的平方和偏离 1 后，概率不再有意义。旋转门本身保范数，但数值误差要偶尔归一。"
    },
    {
      "title": "只用一次测量就更新",
      "detail": "一条染色体应测量若干次，用最好的那次决定转角，否则噪声会把振幅转乱。"
    }
  ],
  "knobs": [
    {
      "name": "转角大小",
      "hint": "太大一下就转到 0 或 1，探索没了。示例用 0.05π。"
    },
    {
      "name": "测量次数",
      "hint": "每条染色体每代测 4 次，用最好的观测去旋转。"
    }
  ],
  "python": [
    {
      "filename": "quantum_ga.py",
      "caption": "20 位 One-Max。量子比特测量出 0/1，旋转门推向当前最好串。打印还差的 1 的个数。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(0)\nbits, pop = 20, 8\nalpha = np.full((pop, bits), 1 / np.sqrt(2))\nbeta = np.full((pop, bits), 1 / np.sqrt(2))\nbest_bits = None\nbest_fit = -1\n\ndef measure():\n    return (rng.random((pop, bits)) < beta ** 2).astype(int)\n\nfor _ in range(40):\n    observed = measure()\n    fit = observed.sum(axis=1)\n    i = int(np.argmax(fit))\n    if fit[i] > best_fit:\n        best_fit = int(fit[i])\n        best_bits = observed[i].copy()\n    theta = 0.05 * np.pi\n    for i in range(pop):\n        for j in range(bits):\n            if observed[i, j] == best_bits[j]:\n                continue\n            sign = 1 if best_bits[j] == 1 else -1\n            a, b = alpha[i, j], beta[i, j]\n            alpha[i, j] = a * np.cos(sign * theta) - b * np.sin(sign * theta)\n            beta[i, j] = a * np.sin(sign * theta) + b * np.cos(sign * theta)\n    norm = np.sqrt(alpha ** 2 + beta ** 2)\n    alpha, beta = alpha / norm, beta / norm\nprint(\"best\", bits - best_fit)\n"
    }
  ],
  "related": [
    "quantum-pso",
    "genetic-algorithm",
    "cross-entropy"
  ],
  "sources": [
    "Han, K.-H., Kim, J.-H. Genetic quantum algorithm and its application to combinatorial optimization problem. IEEE Congress on Evolutionary Computation, 2000."
  ]
},
{
  "id": "clonal-selection",
  "name": "克隆选择",
  "nameEn": "Clonal Selection Algorithm",
  "summary": "亲和度高的抗体克隆得更多，变异得更少；差的抗体被随机新抗体换掉，用来保持多样性。",
  "family": "其他元启发式",
  "tasks": [
    "continuous",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "克隆选择",
    "CLONALG",
    "人工免疫"
  ],
  "principle": [
    {
      "title": "克隆数目和亲和度成正比",
      "paragraphs": [
        "抗体是候选解，亲和度在最小化问题里用函数值的相反数或倒数表示。每一代选出亲和度最高的 n 个，第 i 名克隆出大约与名次成反比的份数：越好，克隆越多。",
        "每个克隆再变异。变异强度与亲和度相反：好的克隆只做小步，差的克隆大步跳。de Castro 和 Von Zuben 用这个规则做多峰优化和模式识别。变异之后，每个父代只留下它的克隆里最好的一个。"
      ],
      "formula": {
        "tex": "n_i \\propto \\frac{1}{i}, \\qquad \\sigma_i \\propto \\exp(-a \\cdot \\mathrm{affinity})",
        "caption": "i 是名次。亲和度越高，步长指数越小。"
      }
    },
    {
      "title": "替换最差的一部分",
      "paragraphs": [
        "克隆选择若只保留好抗体，种群会收成一个峰。算法特意把亲和度最低的一部分丢掉，换成随机新抗体。这是它和精英遗传算法的差别：多样性靠受体编辑，不靠交叉。",
        "示例在二维球函数上做实数编码的克隆选择。亲和度取函数值的相反数，打印最好的函数值。"
      ]
    },
    {
      "title": "和 opt-aiNet",
      "paragraphs": [
        "CLONALG 不比较抗体之间的距离。opt-aiNet 在克隆、变异之后还按距离抑制，专门为了在多个峰上各留一个抗体。单峰的球函数用克隆选择就够，不必再做抑制。"
      ]
    }
  ],
  "pros": [
    "好解得到更多、更细的局部搜索，差解负责探索。",
    "没有交叉，实数和二进制都能用同一套克隆规则。",
    "替换最差抗体，能把搜索从已经挤满的区域里拔出来。"
  ],
  "cons": [
    "克隆份数随种群线性增长，评价次数比看起来的代数多。",
    "单峰上那些随机替换的抗体大多是浪费。"
  ],
  "pitfalls": [
    {
      "title": "变异强度和亲和度写成正比",
      "detail": "好解被大幅度改掉，克隆的意义就没了。"
    },
    {
      "title": "不替换最差抗体",
      "detail": "多峰上所有抗体最终挤在同一个峰，这是 CLONALG 原文要避免的。"
    }
  ],
  "knobs": [
    {
      "name": "克隆倍数",
      "hint": "最好的抗体克隆 4 到 8 份是常见起点。"
    },
    {
      "name": "替换比例",
      "hint": "每代替换最差的 10% 到 20%。"
    }
  ],
  "python": [
    {
      "filename": "clonal_selection.py",
      "caption": "二维球函数。前一半抗体按名次克隆并做高斯变异，最差的两只换成随机抗体。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(12)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\npop = 12\nX = rng.uniform(lo, hi, size=(pop, dim))\nbest = min(f(x) for x in X)\nfor _ in range(25):\n    order = np.argsort([f(x) for x in X])\n    X = X[order]\n    nxt = []\n    for rank, x in enumerate(X[: pop // 2]):\n        copies = pop // 2 - rank\n        scale = 0.3 * np.exp(-0.4 * (pop // 2 - rank))\n        pool = [x]\n        for _c in range(copies):\n            pool.append(np.clip(x + rng.normal(scale=scale, size=dim), lo, hi))\n        nxt.append(min(pool, key=f))\n    while len(nxt) < pop:\n        nxt.append(rng.uniform(lo, hi, size=dim))\n    X = np.array(nxt)\n    best = min(best, min(f(x) for x in X))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "genetic-algorithm",
    "differential-evolution",
    "cross-entropy"
  ],
  "sources": [
    "de Castro, L. N., Von Zuben, F. J. Learning and optimization using the clonal selection principle. IEEE Transactions on Evolutionary Computation, 2002."
  ]
},
{
  "id": "plant-growth",
  "name": "模拟植物生长",
  "nameEn": "Plant Growth Simulation Algorithm",
  "summary": "把可行点当成生长点，形态素浓度按相对优劣分配，用轮盘决定从哪个点往邻域长出新点。",
  "family": "其他元启发式",
  "tasks": [
    "continuous",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "植物生长",
    "PGSA",
    "模拟植物生长算法"
  ],
  "principle": [
    {
      "title": "形态素浓度",
      "paragraphs": [
        "李彤等人用植物向光生长的形态素分配来做整数规划。搜索点是生长点。最小化时，一个点的形态素浓度正比于它比当前最差点好多少，再归一化成概率。越好的点，越可能被选中继续生长。",
        "选中之后，沿每个坐标的正负方向长出步长为 1 的新点，越界的丢掉。新点若比父点好，就成为新的生长点。这是在整数格点上的邻域生长，不是连续的梯度。"
      ],
      "formula": {
        "tex": "C_i=\\frac{f_{\\max}-f_i}{\\sum_j (f_{\\max}-f_j)}",
        "caption": "f 是目标。最差点的浓度为 0，不会再被选中，除非它仍是唯一的点。"
      }
    },
    {
      "title": "和贪心的差别",
      "paragraphs": [
        "贪心只从当前最好的点长。植物生长按浓度随机选，较差但还没差到头的点也有机会长出一条新枝，所以能离开整数格上的局部最优。浓度全部集中到一个点时，它又退回贪心。",
        "示例在 [-8, 8] 的整数格上最小化平方和。生长点超过 20 个时丢掉最差的，避免格子被填满。打印最好的函数值。"
      ]
    },
    {
      "title": "离散是本意",
      "paragraphs": [
        "原文针对整数规划和斯坦纳树，生长方向是可行的离散邻域。把它直接搬到任意实数上，需要另定步长，那已经是后来的连续变体。示例保持整数步长，不把格子改成实数步。读的时候把这一段和同页公式对着看。"
      ]
    }
  ],
  "pros": [
    "概率和目标的相对差距成正比，比单纯轮盘赌适应度好解释。",
    "整数格上的邻域就是加减 1，约束可以在长出新点时检查。",
    "不需要交叉和温度。"
  ],
  "cons": [
    "每个点要尝试所有坐标方向，维度一高，一轮生长就很贵。",
    "生长点不限制数量时，格子上的点会指数增加。"
  ],
  "pitfalls": [
    {
      "title": "浓度用绝对函数值且函数可负",
      "detail": "负值和正值混在一起时轮盘会失效。应使用与最差点的差，并保证非负。"
    },
    {
      "title": "新点不判重",
      "detail": "同一个整数点被反复加入，浓度被重复计算。"
    }
  ],
  "knobs": [
    {
      "name": "生长点上限",
      "hint": "超过就删掉最差的。示例是 20。"
    },
    {
      "name": "步长",
      "hint": "整数规划用 1。连续变体才把步长改成实数。"
    }
  ],
  "python": [
    {
      "filename": "plant_growth.py",
      "caption": "整数格点上的植物生长。形态素按与最差点的差距归一化，选中的点向四个方向各长一步。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(0)\n\ndef f(x):\n    return float(x[0] ** 2 + x[1] ** 2)\n\npoints = [np.array([4, -5])]\nbest = f(points[0])\nfor _ in range(40):\n    values = np.array([f(p) for p in points])\n    gap = values.max() - values\n    if gap.sum() <= 0:\n        probs = np.ones(len(points)) / len(points)\n    else:\n        probs = gap / gap.sum()\n    i = int(rng.choice(len(points), p=probs))\n    base = points[i]\n    for step in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n        nxt = np.clip(base + np.array(step), -8, 8)\n        if any(np.array_equal(nxt, p) for p in points):\n            continue\n        points.append(nxt)\n        best = min(best, f(nxt))\n    if len(points) > 20:\n        points = [points[i] for i in np.argsort([f(p) for p in points])[:20]]\nprint(\"best\", best)\n"
    }
  ],
  "related": [
    "clonal-selection",
    "greedy",
    "harmony"
  ],
  "sources": [
    "李彤, 王春峰, 王文波, 宿伟玲. 求解整数规划的一种仿生类全局优化算法——模拟植物生长算法. 系统工程理论与实践, 2005."
  ]
}
];
