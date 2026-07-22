import assert from "node:assert/strict";
import test from "node:test";

import { buildPromptWithImageSkill, isSupportedImageSkillFile } from "../src/lib/image-skill-prompt.ts";

test("buildPromptWithImageSkill returns the original prompt when no skill is provided", () => {
    assert.equal(buildPromptWithImageSkill("画一只玻璃质感的水杯", null), "画一只玻璃质感的水杯");
});

test("buildPromptWithImageSkill wraps uploaded skill text as hidden generation rules", () => {
    const prompt = buildPromptWithImageSkill("画一张海报", { name: "brand-style.md", content: "# Brand\nUse crisp edges." });

    assert.match(prompt, /^画一张海报\n\n/);
    assert.match(prompt, /请把它当作生成规则、风格规范和约束条件/);
    assert.match(prompt, /<skill name="brand-style\.md">/);
    assert.match(prompt, /# Brand\nUse crisp edges\./);
    assert.match(prompt, /<\/skill>$/);
});

test("buildPromptWithImageSkill ignores empty skill content", () => {
    assert.equal(buildPromptWithImageSkill("画一张海报", { name: "empty.md", content: "   \n\t" }), "画一张海报");
});

test("isSupportedImageSkillFile accepts markdown and plain text files", () => {
    assert.equal(isSupportedImageSkillFile({ name: "SKILL.md", type: "" }), true);
    assert.equal(isSupportedImageSkillFile({ name: "notes.txt", type: "" }), true);
    assert.equal(isSupportedImageSkillFile({ name: "download", type: "text/markdown" }), true);
    assert.equal(isSupportedImageSkillFile({ name: "image.png", type: "image/png" }), false);
});
