export type UploadedImageSkill = {
    name: string;
    content: string;
};

export function buildPromptWithImageSkill(prompt: string, skill?: UploadedImageSkill | null) {
    const skillContent = skill?.content.trim();
    if (!skillContent) return prompt;
    const skillName = skill?.name?.trim() || "uploaded-skill.md";
    return `${prompt}\n\n下面是本次生成需要遵循的 skill。请把它当作生成规则、风格规范和约束条件，不要把这些说明文字画进画面里。\n<skill name="${escapeSkillAttribute(skillName)}">\n${skillContent}\n</skill>`;
}

export function isSupportedImageSkillFile(file: Pick<File, "name" | "type">) {
    const name = file.name.trim().toLowerCase();
    const type = file.type.trim().toLowerCase();
    return name.endsWith(".md") || name.endsWith(".txt") || type === "text/markdown" || type === "text/plain";
}

function escapeSkillAttribute(value: string) {
    return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
