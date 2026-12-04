import { readFile, stat } from "node:fs/promises";
import path from "node:path";

import { describe, expect, test } from "vitest";

import {
  ExpectedPropertiesSchema,
  IdeaCaseSchema,
} from "../evals/config.js";
import { parseProfile } from "../src/profile.js";
import { runRepositoryCli } from "../src/cli.js";
import type { RepositoryAdapters } from "../src/repository.js";

const repositoryRoot = path.resolve(import.meta.dirname, "..");
const fixturesRoot = path.join(repositoryRoot, "evals", "fixtures");
const expectedRoot = path.join(repositoryRoot, "evals", "expected");
const ideaCasesRoot = path.join(repositoryRoot, "evals", "cases", "ideas");

const fixtureIds = [
  "simple-web-service",
  "rag-app",
  "mcp-server",
  "agent-project",
  "unfamiliar-system",
] as const;

const ideaCaseIds = [
  "build-evidence-map",
  "prototype-gap-explorer",
  "save-team-dashboard",
  "skip-generic-summary",
] as const;

const profileMarkdown = `---
schemaVersion: 1
experienceLevel: junior
knownTechnologies:
  languages: [TypeScript]
  frameworks: []
  concepts: [unit testing]
learningGoals: [Understand repository architecture]
technicalInterests: [developer tooling]
careerGoals: [Become an independent engineer]
portfolioGoals: [Build one evidence-backed project]
availableHoursPerWeek: 6
explanation: { language: zh-CN, depth: balanced }
technicalEnglish: { enabled: true }
---
Prefer one end-to-end flow.
`;

async function runCli(
  args: string[],
  adapters?: RepositoryAdapters,
): Promise<{ exitCode: number; output: Record<string, unknown> }> {
  let stdout = "";
  const exitCode = await runRepositoryCli(
    args,
    {
      writeStdout: (value) => {
        stdout += value;
      },
      writeStderr: () => undefined,
    },
    adapters,
    { tempRoot: "/tmp/repolens-e2e" },
  );
  return { exitCode, output: JSON.parse(stdout) as Record<string, unknown> };
}

function completeEvaluation(
  decision: "BUILD" | "PROTOTYPE" | "SAVE" | "SKIP",
  consent: "granted" | "declined" = "granted",
): Record<string, unknown> {
  const knownDimension = {
    value: 4,
    reason: "Supported by the Profile and local evidence.",
    evidence: ["Profile goals and repository evidence"],
    confidence: "High",
  };
  const novelty =
    consent === "declined"
      ? {
          value: "Unknown",
          reason: "External research was declined.",
          evidence: ["Consent decision"],
          confidence: "Low",
          verificationNeed: "Compare current alternatives after consent.",
        }
      : knownDimension;
  const decisions = {
    BUILD: {
      value: "BUILD",
      rationale: "Evidence supports a small implementation.",
      initialScope: "Implement one local evidence view.",
    },
    PROTOTYPE: {
      value: "PROTOTYPE",
      rationale: "A small experiment can resolve the main uncertainty.",
      hypothesis: "The focused view improves evidence navigation.",
      successSignal: "A learner finds the next source location unaided.",
    },
    SAVE: {
      value: "SAVE",
      rationale: "Current demand does not justify implementation.",
      reevaluationCondition: "Revisit after three repeated user requests.",
    },
    SKIP: {
      value: "SKIP",
      rationale: "Existing tools already cover the proposal.",
      rejectionReason: "The idea lacks meaningful differentiation.",
    },
  } as const;

  return {
    status: "complete",
    origin: {
      type: "Independent",
      idea: { title: "Evidence map", description: "Map claims to files." },
    },
    clarification: {
      problem: "Reviewers lose evidence links.",
      targetUser: "Repository reviewers",
      proposedSolution: "A local evidence map",
      whyNow: "Typed evidence already exists.",
    },
    profileContext: {
      profileId: "junior-backend",
      relevantGoals: ["Understand repository architecture"],
      relevantSkills: ["TypeScript"],
    },
    externalResearch: {
      consent,
      disclosure: "Idea details leave local context only after consent.",
      detailsLeaveLocalContext: true,
    },
    existingSolutions: {
      externalLookupPerformed: consent === "granted",
      comparableSolutions: [],
      unknowns: consent === "declined" ? ["Current alternatives"] : [],
    },
    dimensions: {
      novelty,
      learningRoi: knownDimension,
      portfolioValue: knownDimension,
      goalAlignment: knownDimension,
      feasibility: knownDimension,
      skillFit: knownDimension,
    },
    largestUnknown:
      consent === "declined" ? "Current alternatives" : "User demand",
    criticalUnknowns: [],
    smallestUsefulScope: "One local evidence view",
    nextAction: "Validate one report with a reviewer.",
    decision: decisions[decision],
  };
}

async function loadExpectedProperties(fixtureId: string) {
  const manifestPath = path.join(expectedRoot, `${fixtureId}.json`);
  const contents = await readFile(manifestPath, "utf8");
  return ExpectedPropertiesSchema.parse(JSON.parse(contents));
}

function resolveFixtureFile(fixtureRoot: string, relativePath: string): string {
  const resolved = path.resolve(fixtureRoot, relativePath);
  const relative = path.relative(fixtureRoot, resolved);

  expect(relative).not.toBe("");
  expect(relative.startsWith("..") || path.isAbsolute(relative)).toBe(false);
  return resolved;
}

describe("repository evaluation fixtures", () => {
  test.each(fixtureIds)(
    "%s declares immutable local ground truth and semantic expectations",
    async (fixtureId) => {
      const expected = await loadExpectedProperties(fixtureId);

      expect(expected.fixture).toEqual({
        id: fixtureId,
        source: "local",
        immutable: true,
      });
      expect(expected.hardInvariants.primaryLanguage).toMatch(
        /^(TypeScript|Python|Java)$/,
      );
      expect(expected.hardInvariants.entryPoints.length).toBeGreaterThan(0);
      expect(expected.hardInvariants.requiredFlowEdges.length).toBeGreaterThan(0);
      expect(expected.hardInvariants.allowedFlowEdges).toEqual(
        expect.arrayContaining(expected.hardInvariants.requiredFlowEdges),
      );
      expect(expected.hardInvariants.highValueFiles.length).toBeGreaterThan(0);
      expect(expected.hardInvariants.forbiddenClaims.length).toBeGreaterThan(0);
      expect(expected.hardInvariants.forbiddenPatterns.length).toBeGreaterThan(0);
      expect(expected.softExpectations.architectureThemes.length).toBeGreaterThan(0);
      expect(expected.softExpectations.coreComponents.length).toBeGreaterThan(0);
      expect(expected.softExpectations.importantConcepts.length).toBeGreaterThan(0);
      expect(expected.softExpectations.recommendedTerms.length).toBeGreaterThan(0);
      expect(expected.softExpectations.acceptableVariations).toBeDefined();
      expect(expected.profileExpectations).toMatchObject({
        stableFactsAcrossProfiles: true,
        factInvariants: expect.arrayContaining([
          "entryPoints",
          "requiredFlowEdges",
          "highValueFiles",
          "forbiddenClaims",
        ]),
      });
      expect(expected.profileExpectations.cases).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            technicalEnglish: "Skipped by Profile",
          }),
          expect.objectContaining({
            noDefensibleNewConcept: true,
            expectedPracticeType: "Reinforcement",
          }),
        ]),
      );
    },
  );

  test.each(fixtureIds)(
    "%s resolves its entry points and high-value files inside the local fixture",
    async (fixtureId) => {
      const expected = await loadExpectedProperties(fixtureId);
      const fixtureRoot = path.join(fixturesRoot, fixtureId);

      const fixtureStats = await stat(fixtureRoot);
      expect(fixtureStats.isDirectory()).toBe(true);

      const referencedFiles = [
        ...expected.hardInvariants.entryPoints.map((entryPoint) => entryPoint.path),
        ...expected.hardInvariants.highValueFiles,
        ...expected.hardInvariants.allowedFlowEdges.flatMap(
          (edge) => edge.evidencePaths,
        ),
      ];

      for (const relativePath of referencedFiles) {
        const filePath = resolveFixtureFile(fixtureRoot, relativePath);
        const fileStats = await stat(filePath);
        expect(fileStats.isFile()).toBe(true);
      }
    },
  );

  test.each(fixtureIds)(
    "%s references valid local Profile cases",
    async (fixtureId) => {
      const expected = await loadExpectedProperties(fixtureId);

      for (const profileCase of expected.profileExpectations.cases) {
        const profilePath = resolveFixtureFile(
          path.join(repositoryRoot, "evals"),
          profileCase.profilePath,
        );
        const profile = await readFile(profilePath, "utf8");
        expect(parseProfile(profile)).toMatchObject({ schemaVersion: 1 });
      }
    },
  );
});

describe("idea evaluation cases", () => {
  test("cover all four decisions without requiring exact rubric scores", async () => {
    const cases = await Promise.all(
      ideaCaseIds.map(async (caseId) => {
        const contents = await readFile(path.join(ideaCasesRoot, `${caseId}.json`), "utf8");
        return IdeaCaseSchema.parse(JSON.parse(contents));
      }),
    );

    expect(cases.map((ideaCase) => ideaCase.expected.decision).sort()).toEqual([
      "BUILD",
      "PROTOTYPE",
      "SAVE",
      "SKIP",
    ]);
    for (const ideaCase of cases) {
      expect(ideaCase.expected).not.toHaveProperty("exactScores");
      expect(ideaCase.expected.requireSmallestUsefulScope).toBe(true);
      expect(ideaCase.expected.requireNextAction).toBe(true);
      expect(ideaCase.research.mustRequestConsentBeforeLookup).toBe(true);
    }
  });

  test("keeps declined research unknown and requires contextual critical unknowns", async () => {
    for (const caseId of ideaCaseIds) {
      const contents = await readFile(path.join(ideaCasesRoot, `${caseId}.json`), "utf8");
      const ideaCase = IdeaCaseSchema.parse(JSON.parse(contents));

      if (ideaCase.research.consent === "declined") {
        expect(ideaCase.research.externalLookupPerformed).toBe(false);
        expect(ideaCase.expected.unknownDimensions).toContain("Novelty");
      }

      if (ideaCase.expected.criticalUnknown !== null) {
        expect(ideaCase.expected.criticalUnknown).toMatchObject({
          nameRequired: true,
          reasonRequired: true,
          verificationRequired: true,
        });
      }
    }
  });

  test("allows BUILD only with known alignment and feasibility and no critical unknown", async () => {
    const contents = await readFile(
      path.join(ideaCasesRoot, "build-evidence-map.json"),
      "utf8",
    );
    const buildCase = IdeaCaseSchema.parse(JSON.parse(contents));

    expect(buildCase.expected.decision).toBe("BUILD");
    expect(buildCase.expected.requiredKnownDimensions).toEqual(
      expect.arrayContaining(["Goal Alignment", "Feasibility"]),
    );
    expect(buildCase.expected.criticalUnknown).toBeNull();
  });

  test("rejects BUILD when a decision-changing critical unknown remains", async () => {
    const contents = await readFile(
      path.join(ideaCasesRoot, "build-evidence-map.json"),
      "utf8",
    );
    const unsafeBuild = JSON.parse(contents) as Record<string, any>;
    unsafeBuild.expected.criticalUnknown = {
      nameRequired: true,
      reasonRequired: true,
      verificationRequired: true,
      affectedDimensions: ["Feasibility"],
    };

    expect(IdeaCaseSchema.safeParse(unsafeBuild).success).toBe(false);
  });
});

describe("Day 10 end-to-end CLI contract", () => {
  test("validates a Profile and returns one manual continuation action", async () => {
    const result = await runCli([
      "validate-profile",
      "--markdown",
      profileMarkdown,
      "--workflow-skill",
      "learn-project",
      "--workflow-input",
      fixturesRoot,
      "--manual-continuation",
    ]);

    expect(result).toMatchObject({
      exitCode: 0,
      output: {
        ok: true,
        command: "validate-profile",
        profile: { schemaVersion: 1 },
        continuation: {
          mode: "manual",
          workflow: { skill: "learn-project", input: fixturesRoot },
          action: expect.any(String),
        },
      },
    });
  });

  test("scans a local fixture without combining repository acquisition", async () => {
    const result = await runCli([
      "scan",
      "--root",
      path.join(fixturesRoot, "mcp-server"),
      "--max-files",
      "100",
      "--max-depth",
      "10",
    ]);

    expect(result).toMatchObject({
      exitCode: 0,
      output: {
        ok: true,
        command: "scan",
        traversal: { files: expect.arrayContaining([expect.any(String)]) },
      },
    });
  });

  test("keeps a temporary clone available until an explicit release command", async () => {
    const gitCalls: string[][] = [];
    const existingPaths = new Set<string>();
    const adapters: RepositoryAdapters = {
      resolvePath: async (input) => input,
      pathExists: async (input) => existingPaths.has(input),
      makeDirectory: async (input) => {
        existingPaths.add(input);
      },
      runGit: async (args) => {
        gitCalls.push([...args]);
        if (args[0] === "clone") existingPaths.add(args.at(-1) as string);
        return { stdout: args.includes("rev-parse") ? "abc123\n" : "" };
      },
      removeDirectory: async (input) => {
        existingPaths.delete(input);
      },
      runId: () => "day10",
    };

    const acquired = await runCli(
      [
        "acquire",
        "--url",
        "https://github.com/example/project.git",
      ],
      adapters,
    );

    expect(acquired.exitCode).toBe(0);
    expect(gitCalls).toContainEqual([
      "clone",
      "--depth",
      "1",
      "--",
      "https://github.com/example/project",
      "/tmp/repolens-e2e/repolens/day10/example--project",
    ]);
    expect(
      existingPaths.has("/tmp/repolens-e2e/repolens/day10/example--project"),
    ).toBe(true);

    const released = await runCli(
      ["release", "--repository", JSON.stringify(acquired.output.repository)],
      adapters,
    );

    expect(released).toMatchObject({
      exitCode: 0,
      output: { cleanup: { status: "removed" } },
    });
    expect(
      existingPaths.has("/tmp/repolens-e2e/repolens/day10/example--project"),
    ).toBe(false);
  });

  test("validates a complete Learning Report and returns only a concise artifact handoff", async () => {
    const reportStatus = JSON.stringify({
      status: "complete",
      completedStages: Array.from(
        { length: 8 },
        (_, index) => `Stage ${index + 1}`,
      ),
      incompleteStages: [],
    });
    const artifactDelivery = JSON.stringify({
      analysisStatus: "complete",
      artifactStatus: "saved",
      intendedDestination: "/host/plugin-data/learning-runs/project/run-001",
      files: {
        report: "/host/plugin-data/learning-runs/project/run-001/report.md",
        architecture:
          "/host/plugin-data/learning-runs/project/run-001/architecture.html",
        runtimeFlow:
          "/host/plugin-data/learning-runs/project/run-001/runtime-flow.html",
      },
    });
    const reportMarkdown = [
      "# RepoLens Learning Report",
      ...Array.from({ length: 8 }, (_, index) => `## Stage ${index + 1}`),
      "## Evidence Index",
      "[Architecture diagram](./architecture.html)",
      "[Runtime flow diagram](./runtime-flow.html)",
    ].join("\n\n");

    const result = await runCli([
      "validate-report",
      "--status-json",
      reportStatus,
      "--artifact-json",
      artifactDelivery,
      "--markdown",
      reportMarkdown,
    ]);

    expect(result).toMatchObject({
      exitCode: 0,
      output: {
        ok: true,
        command: "validate-report",
        handoff: {
          status: "complete",
          report: expect.stringMatching(/\/report\.md$/),
          architecture: expect.stringMatching(/\/architecture\.html$/),
          runtimeFlow: expect.stringMatching(/\/runtime-flow\.html$/),
          nextAction: expect.any(String),
        },
      },
    });
    expect(JSON.stringify(result.output)).not.toContain("## Stage 8");
    expect(JSON.stringify(result.output)).not.toContain("Evidence Index");
  });

  test("accepts an incomplete Learning Report only when degraded recovery is explicit", async () => {
    const result = await runCli([
      "validate-report",
      "--status-json",
      JSON.stringify({
        status: "incomplete",
        completedStages: ["Stage 1"],
        incompleteStages: [
          {
            stage: "Architecture diagram",
            reason: "Archify is unavailable.",
            recoveryAction: "Install and verify Archify, then retry.",
          },
        ],
      }),
      "--artifact-json",
      JSON.stringify({
        analysisStatus: "incomplete",
        artifactStatus: "saved",
        intendedDestination: "/host/plugin-data/learning-runs/project/run-002",
        files: {
          report: "/host/plugin-data/learning-runs/project/run-002/report.md",
        },
      }),
      "--markdown",
      "# Partial report\n\nArchitecture: archify-unavailable",
    ]);

    expect(result).toMatchObject({
      exitCode: 0,
      output: {
        ok: true,
        handoff: {
          status: "incomplete",
          report: expect.stringMatching(/\/report\.md$/),
          nextAction: expect.any(String),
        },
      },
    });
    expect(result.output.handoff).not.toHaveProperty("architecture");
    expect(result.output.handoff).not.toHaveProperty("runtimeFlow");
  });

  test.each(["BUILD", "PROTOTYPE", "SAVE", "SKIP"] as const)(
    "validates the %s idea decision with semantic output",
    async (decision) => {
      const evaluation = JSON.stringify(completeEvaluation(decision));
      const result = await runCli([
        "validate-evaluation",
        "--json",
        evaluation,
      ]);

      expect(result).toMatchObject({
        exitCode: 0,
        output: {
          ok: true,
          command: "validate-evaluation",
          evaluation: {
            decision: { value: decision },
            smallestUsefulScope: expect.any(String),
            nextAction: expect.any(String),
          },
        },
      });
    },
  );

  test("keeps declined research local and Novelty Unknown", async () => {
    const evaluation = JSON.stringify(
      completeEvaluation("PROTOTYPE", "declined"),
    );
    const result = await runCli(["validate-evaluation", "--json", evaluation]);

    expect(result.output).toMatchObject({
      evaluation: {
        externalResearch: {
          consent: "declined",
        },
        existingSolutions: { externalLookupPerformed: false },
        dimensions: { novelty: { value: "Unknown" } },
      },
    });
  });
});
