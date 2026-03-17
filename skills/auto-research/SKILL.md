---
name: auto-research
description: "Self-improving skill optimizer using Karpathy's auto-research methodology. Define binary evals, run mutation loops, and let the agent optimize any SKILL.md overnight. The mutation log transfers between model generations."
---

# Auto-Research — Skill Optimizer

Applies Andrej Karpathy's auto-research methodology to any SKILL.md file. Defines binary eval criteria, runs the skill multiple times, scores results, mutates the prompt, and iterates until near-perfect pass rates.

**Inspired by:** Karpathy's autoresearch, IndyDevDan's skill optimization, Nick Saraev's diagram optimization.

## When To Use

- User says "auto-research", "autoresearch", "self-improving skill", "optimize skill", "skill optimization loop"
- A skill works ~70% of the time and needs to reach ~95%+
- User wants to improve a SKILL.md through automated testing

## Core Principle

```
SKILL.md = train.py
Eval pass rate = objective metric
Test suite = measurement tool  
The prompt = the thing you mutate
Mutation log = transferable asset between model generations
```

## The Three Ingredients

1. **Objective Metric:** Binary eval pass rate (N passes / N criteria × batch_size)
2. **Measurement Tool:** The eval criteria run by the agent against each output
3. **Something to Change:** The SKILL.md instructions themselves

## Commands

### `/skill:auto-research <skill-name>`

Full auto-research optimization loop.

**Input from user:**
```
I want to auto-research optimize my [SKILL NAME] skill.

Eval criteria:
1. [yes/no question about the output]
2. [yes/no question about the output]  
3. [yes/no question about the output]

Run [batch_size] per round, [interval] intervals, [max_rounds] rounds max.
```

**Default parameters if not specified:**
- batch_size: 10
- interval: 2 minutes
- max_rounds: 50
- termination: perfect score OR max_rounds OR 5 consecutive reverts

## Workflow

### Step 1: Setup

1. Read the target SKILL.md using `read` tool
2. Parse the user's binary eval criteria
3. Validate: criteria MUST be yes/no questions. No Likert scales (1-7), no ranges, no subjective quality scores. Binary only.
4. Create the research directory:
   ```
   <skill-dir>/auto-research/
   ├── baseline.md          # Original SKILL.md snapshot
   ├── current-best.md      # Best performing version
   ├── research-log.jsonl   # Every mutation + result
   └── eval-criteria.json   # The binary eval questions
   ```

### Step 2: Baseline

1. Save a copy of the original SKILL.md as `baseline.md`
2. Run the skill `batch_size` times
3. For each output, evaluate against ALL criteria (yes=1, no=0)
4. Calculate baseline score: `(total_passes / (batch_size × num_criteria)) × 100`
5. Log baseline to `research-log.jsonl`:
   ```json
   {"round": 0, "type": "baseline", "score": 80.0, "passes": 32, "total": 40, "per_criteria": [8, 9, 7, 8]}
   ```
6. Report: "Baseline: 32/40 (80.0%). Starting optimization..."

### Step 3: Mutation Loop

For each round (1 to max_rounds):

1. **Analyze weaknesses:** Find the eval criterion with the lowest pass rate
2. **Targeted mutation:** Modify the SKILL.md instructions to specifically address the weakest criterion. Do NOT rewrite the entire skill — make surgical, targeted changes.
3. **Re-evaluate:** Run the skill `batch_size` times with the mutated prompt
4. **Score:** Calculate new pass rate
5. **Decision:**
   - If score improved → KEEP the mutation, update `current-best.md`
   - If score same or worse → REVERT to previous best
6. **Log** the mutation, what changed, the score, and the decision:
   ```json
   {"round": 3, "type": "mutation", "target_criteria": "text legibility", "change": "Added explicit instruction for 14px minimum font size", "score": 87.5, "passes": 35, "total": 40, "decision": "keep", "per_criteria": [10, 9, 8, 8]}
   ```

### Step 4: Termination

Stop when ANY of these conditions is met:
- **Perfect score:** All criteria pass on all outputs (100%)
- **Max rounds reached:** Hit the max_rounds limit
- **Plateau detected:** 5 consecutive reverts (the current prompt structure can't improve further — needs a paradigm shift, not a tweak)

### Step 5: Report

1. Show final score vs baseline:
   ```
   Auto-Research Complete — [SKILL NAME]
   
   Baseline:    32/40 (80.0%)
   Final:       39/40 (97.5%)
   Improvement: +17.5%
   Rounds:      12
   Mutations:   8 kept, 4 reverted
   
   Weakest criterion: "text legibility" (improved from 70% → 100%)
   Strongest criterion: "pastel colors" (was already 90%, now 100%)
   ```
2. Copy `current-best.md` back to the original SKILL.md location
3. Preserve `research-log.jsonl` — this is the most valuable output. It transfers to future models.

## Rules for Writing Good Eval Criteria

### DO:
- Use binary yes/no questions
- Keep criteria independent (one shouldn't depend on another)
- Test for observable, concrete properties
- Use 3-6 criteria maximum

### DON'T:
- Use scales (1-7, 1-10, A-F)
- Use subjective judgments ("Is it beautiful?")
- Over-constrain ("Must be exactly 47 words") — the model will game narrow rules
- Test for things the model can parrot without understanding

### Good examples:
```
1. Does the output contain a working code example? (yes/no)
2. Does the code example run without errors? (yes/no)
3. Is there a clear explanation before the code? (yes/no)
4. Does it handle the edge case of empty input? (yes/no)
```

### Bad examples:
```
1. Rate the code quality from 1-10 (NO — Likert scale)
2. Is the code beautiful? (NO — subjective)
3. Is the output exactly 3 paragraphs? (NO — over-constrained, model will game it)
```

## Cost Estimation

- Each skill execution: ~$0.01-0.05 depending on model
- Batch of 10: ~$0.10-0.50
- Full 50-round optimization: ~$5-25
- ROI: A skill you use 100+ times pays for itself in 1 day

## The Mutation Log Is The Real Asset

The `research-log.jsonl` file contains every mutation the model tried — what worked, what didn't, and why. When a new model (GPT-6, Opus 5.0) becomes available:

1. Load the research log
2. The new model reads what was tried
3. It can skip failed approaches and build on successful ones
4. Optimization restarts from a higher baseline

This makes your research a **compounding asset** that appreciates with each model generation.

## Integration with pi-evolve

If `pi-evolve` is installed, auto-research can use its genetic mutation operators for more sophisticated prompt mutations. The auto-research skill handles the eval loop; pi-evolve handles the mutation strategy.

## Integration with pi-library

After optimization, use `/library add` to register the improved skill in your catalog. The research log should be stored alongside the skill for future reference.
