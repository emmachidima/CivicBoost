import { describe, it, expect, beforeEach } from "vitest";

const ERR_NOT_AUTHORIZED = 100;
const ERR_INVALID_SCORE = 101;
const ERR_ALREADY_CLAIMED = 102;
const ERR_INSUFFICIENT_BALANCE = 103;
const ERR_INVALID_QUIZ_ID = 104;
const ERR_INVALID_USER = 105;
const ERR_REWARD_NOT_SET = 106;
const ERR_INVALID_THRESHOLD = 107;
const ERR_INVALID_REWARD_AMOUNT = 108;
const ERR_CONTRACT_NOT_SET = 109;
const ERR_INVALID_MULTIPLIER = 110;
const ERR_CLAIM_COOLDOWN = 111;
const ERR_INVALID_LEVEL = 112;
const ERR_MAX_REWARDS_EXCEEDED = 113;
const ERR_INVALID_TIMESTAMP = 114;
const ERR_INVALID_BONUS = 115;
const ERR_INACTIVE = 116;
const ERR_PAUSED = 117;
const ERR_INVALID_PARAM = 118;
const ERR_OVERFLOW = 119;
const ERR_UNDERFLOW = 120;

interface QuizReward {
  base: number;
  bonus: number;
  threshold: number;
}

interface UserClaim {
  quizId: number;
  claimed: boolean;
  timestamp: number;
}

interface RewardEntry {
  quizId: number;
  amount: number;
  timestamp: number;
}

interface Result<T> {
  ok: boolean;
  value: T;
}

class RewardDistributorMock {
  state: {
    contractOwner: string;
    quizContract: string | null;
    tokenContract: string | null;
    profileContract: string | null;
    baseReward: number;
    bonusThreshold: number;
    bonusReward: number;
    maxRewardsPerUser: number;
    claimCooldown: number;
    paused: boolean;
    totalRewardsDistributed: number;
    rewardMultiplier: number;
    minScore: number;
    userClaims: Map<string, UserClaim>;
    quizRewards: Map<number, QuizReward>;
    userRewardHistory: Map<string, RewardEntry[]>;
    userLevels: Map<string, number>;
    levelMultipliers: Map<number, number>;
  } = {
    contractOwner: "ST1OWNER",
    quizContract: null,
    tokenContract: null,
    profileContract: null,
    baseReward: 100,
    bonusThreshold: 80,
    bonusReward: 50,
    maxRewardsPerUser: 1000,
    claimCooldown: 144,
    paused: false,
    totalRewardsDistributed: 0,
    rewardMultiplier: 1,
    minScore: 50,
    userClaims: new Map(),
    quizRewards: new Map(),
    userRewardHistory: new Map(),
    userLevels: new Map(),
    levelMultipliers: new Map(),
  };
  blockHeight: number = 0;
  caller: string = "ST1USER";
  quizScores: Map<string, Map<number, number>> = new Map();
  tokenBalances: Map<string, number> = new Map();
  profileProgress: Map<string, Map<number, number>> = new Map();

  constructor() {
    this.reset();
  }

  reset() {
    this.state = {
      contractOwner: "ST1OWNER",
      quizContract: null,
      tokenContract: null,
      profileContract: null,
      baseReward: 100,
      bonusThreshold: 80,
      bonusReward: 50,
      maxRewardsPerUser: 1000,
      claimCooldown: 144,
      paused: false,
      totalRewardsDistributed: 0,
      rewardMultiplier: 1,
      minScore: 50,
      userClaims: new Map(),
      quizRewards: new Map(),
      userRewardHistory: new Map(),
      userLevels: new Map(),
      levelMultipliers: new Map(),
    };
    this.blockHeight = 0;
    this.caller = "ST1USER";
    this.quizScores = new Map();
    this.tokenBalances = new Map();
    this.profileProgress = new Map();
  }

  setQuizContract(contract: string): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (contract === "SP000000000000000000002Q6VF78") return { ok: false, value: ERR_INVALID_USER };
    this.state.quizContract = contract;
    return { ok: true, value: true };
  }

  setTokenContract(contract: string): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (contract === "SP000000000000000000002Q6VF78") return { ok: false, value: ERR_INVALID_USER };
    this.state.tokenContract = contract;
    return { ok: true, value: true };
  }

  setProfileContract(contract: string): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (contract === "SP000000000000000000002Q6VF78") return { ok: false, value: ERR_INVALID_USER };
    this.state.profileContract = contract;
    return { ok: true, value: true };
  }

  setBaseReward(newReward: number): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (newReward <= 0) return { ok: false, value: ERR_INVALID_REWARD_AMOUNT };
    this.state.baseReward = newReward;
    return { ok: true, value: true };
  }

  setBonusThreshold(newThreshold: number): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (newThreshold <= 0 || newThreshold > 100) return { ok: false, value: ERR_INVALID_THRESHOLD };
    this.state.bonusThreshold = newThreshold;
    return { ok: true, value: true };
  }

  setBonusReward(newBonus: number): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (newBonus <= 0) return { ok: false, value: ERR_INVALID_REWARD_AMOUNT };
    this.state.bonusReward = newBonus;
    return { ok: true, value: true };
  }

  setMaxRewardsPerUser(newMax: number): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (newMax <= 0) return { ok: false, value: ERR_INVALID_REWARD_AMOUNT };
    this.state.maxRewardsPerUser = newMax;
    return { ok: true, value: true };
  }

  setClaimCooldown(newCooldown: number): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (newCooldown <= 0) return { ok: false, value: ERR_INVALID_PARAM };
    this.state.claimCooldown = newCooldown;
    return { ok: true, value: true };
  }

  togglePause(): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    this.state.paused = !this.state.paused;
    return { ok: true, value: this.state.paused };
  }

  setLevelMultiplier(level: number, multiplier: number): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (level > 10) return { ok: false, value: ERR_INVALID_LEVEL };
    if (multiplier <= 0) return { ok: false, value: ERR_INVALID_MULTIPLIER };
    this.state.levelMultipliers.set(level, multiplier);
    return { ok: true, value: true };
  }

  setQuizReward(quizId: number, base: number, bonus: number, threshold: number): Result<boolean> {
    if (this.caller !== this.state.contractOwner) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (quizId <= 0) return { ok: false, value: ERR_INVALID_QUIZ_ID };
    if (base <= 0) return { ok: false, value: ERR_INVALID_REWARD_AMOUNT };
    if (bonus <= 0) return { ok: false, value: ERR_INVALID_REWARD_AMOUNT };
    if (threshold <= 0 || threshold > 100) return { ok: false, value: ERR_INVALID_THRESHOLD };
    this.state.quizRewards.set(quizId, { base, bonus, threshold });
    return { ok: true, value: true };
  }

  claimReward(quizId: number, score: number): Result<number> {
    if (this.state.paused) return { ok: false, value: ERR_PAUSED };
    if (this.caller === "SP000000000000000000002Q6VF78") return { ok: false, value: ERR_INVALID_USER };
    if (quizId <= 0) return { ok: false, value: ERR_INVALID_QUIZ_ID };
    if (score < 0 || score > 100) return { ok: false, value: ERR_INVALID_SCORE };
    if (!this.state.quizContract) return { ok: false, value: ERR_CONTRACT_NOT_SET };
    if (!this.state.tokenContract) return { ok: false, value: ERR_CONTRACT_NOT_SET };
    if (!this.state.profileContract) return { ok: false, value: ERR_CONTRACT_NOT_SET };
    const claim = this.state.userClaims.get(this.caller) || { quizId: 0, claimed: false, timestamp: 0 };
    if (claim.claimed) return { ok: false, value: ERR_ALREADY_CLAIMED };
    if (this.blockHeight - claim.timestamp < this.state.claimCooldown) return { ok: false, value: ERR_CLAIM_COOLDOWN };
    if (score < this.state.minScore) return { ok: false, value: ERR_INVALID_SCORE };
    const userScores = this.quizScores.get(this.caller) || new Map();
    if (userScores.get(quizId) !== score) return { ok: false, value: ERR_INVALID_SCORE };
    const quizReward = this.state.quizRewards.get(quizId) || { base: this.state.baseReward, bonus: this.state.bonusReward, threshold: this.state.bonusThreshold };
    const userLevel = this.state.userLevels.get(this.caller) || 0;
    const multiplier = this.state.levelMultipliers.get(userLevel) || 1;
    const baseAmount = quizReward.base * multiplier;
    const bonusAmount = score >= quizReward.threshold ? quizReward.bonus * multiplier : 0;
    const totalAmount = baseAmount + bonusAmount;
    const history = this.state.userRewardHistory.get(this.caller) || [];
    const totalUserRewards = history.reduce((sum, entry) => sum + entry.amount, 0);
    if (totalUserRewards + totalAmount > this.state.maxRewardsPerUser) return { ok: false, value: ERR_MAX_REWARDS_EXCEEDED };
    this.tokenBalances.set(this.caller, (this.tokenBalances.get(this.caller) || 0) + totalAmount);
    const userProgress = this.profileProgress.get(this.caller) || new Map();
    userProgress.set(quizId, score);
    this.profileProgress.set(this.caller, userProgress);
    this.state.userClaims.set(this.caller, { quizId, claimed: true, timestamp: this.blockHeight });
    history.push({ quizId, amount: totalAmount, timestamp: this.blockHeight });
    this.state.userRewardHistory.set(this.caller, history);
    this.state.totalRewardsDistributed += totalAmount;
    if (history.length >= 10) {
      this.state.userLevels.set(this.caller, userLevel + 1);
    }
    return { ok: true, value: totalAmount };
  }

  getUserRewardHistory(user: string): Result<RewardEntry[]> {
    return { ok: true, value: this.state.userRewardHistory.get(user) || [] };
  }

  setMockQuizScore(user: string, quizId: number, score: number) {
    const userScores = this.quizScores.get(user) || new Map();
    userScores.set(quizId, score);
    this.quizScores.set(user, userScores);
  }
}

describe("RewardDistributor", () => {
  let contract: RewardDistributorMock;

  beforeEach(() => {
    contract = new RewardDistributorMock();
    contract.reset();
  });

  it("sets quiz contract successfully", () => {
    contract.caller = "ST1OWNER";
    const result = contract.setQuizContract("ST2QUIZ");
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.quizContract).toBe("ST2QUIZ");
  });

  it("rejects set quiz contract by non-owner", () => {
    contract.caller = "ST3FAKE";
    const result = contract.setQuizContract("ST2QUIZ");
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_NOT_AUTHORIZED);
  });

  it("sets base reward successfully", () => {
    contract.caller = "ST1OWNER";
    const result = contract.setBaseReward(200);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.baseReward).toBe(200);
  });

  it("rejects invalid base reward", () => {
    contract.caller = "ST1OWNER";
    const result = contract.setBaseReward(0);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_REWARD_AMOUNT);
  });

  it("toggles pause successfully", () => {
    contract.caller = "ST1OWNER";
    const result = contract.togglePause();
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.paused).toBe(true);
  });

  it("sets level multiplier successfully", () => {
    contract.caller = "ST1OWNER";
    const result = contract.setLevelMultiplier(1, 2);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.levelMultipliers.get(1)).toBe(2);
  });

  it("rejects invalid level for multiplier", () => {
    contract.caller = "ST1OWNER";
    const result = contract.setLevelMultiplier(11, 2);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_LEVEL);
  });

  it("sets quiz reward successfully", () => {
    contract.caller = "ST1OWNER";
    const result = contract.setQuizReward(1, 150, 75, 85);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    const reward = contract.state.quizRewards.get(1);
    expect(reward?.base).toBe(150);
    expect(reward?.bonus).toBe(75);
    expect(reward?.threshold).toBe(85);
  });

  it("rejects claim when paused", () => {
    contract.caller = "ST1OWNER";
    contract.togglePause();
    contract.setQuizContract("ST2QUIZ");
    contract.setTokenContract("ST3TOKEN");
    contract.setProfileContract("ST4PROFILE");
    contract.caller = "ST1USER";
    contract.setMockQuizScore("ST1USER", 1, 90);
    const result = contract.claimReward(1, 90);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_PAUSED);
  });

  it("rejects claim with invalid score", () => {
    contract.caller = "ST1OWNER";
    contract.setQuizContract("ST2QUIZ");
    contract.setTokenContract("ST3TOKEN");
    contract.setProfileContract("ST4PROFILE");
    contract.caller = "ST1USER";
    contract.setMockQuizScore("ST1USER", 1, 90);
    const result = contract.claimReward(1, 101);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_SCORE);
  });

  it("rejects claim during cooldown", () => {
    contract.caller = "ST1OWNER";
    contract.setQuizContract("ST2QUIZ");
    contract.setTokenContract("ST3TOKEN");
    contract.setProfileContract("ST4PROFILE");
    contract.caller = "ST1USER";
    contract.setMockQuizScore("ST1USER", 1, 90);
    contract.claimReward(1, 90);
    contract.setMockQuizScore("ST1USER", 2, 90);
    const result = contract.claimReward(2, 90);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_CLAIM_COOLDOWN);
  });

  it("rejects claim without contracts set", () => {
    contract.caller = "ST1USER";
    contract.setMockQuizScore("ST1USER", 1, 90);
    const result = contract.claimReward(1, 90);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_CONTRACT_NOT_SET);
  });
});