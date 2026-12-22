"use strict";
const container = document.getElementById("caseStudy");
function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
}
function section(title, value) {
    if (!value || (Array.isArray(value) && !value.length)) return;
    const area = node("section");
    area.append(node("h2", title));
    if (Array.isArray(value)) {
        const list = node("ul", "", "case-features");
        value.forEach(item => list.append(node("li", item)));
        area.append(list);
    } else area.append(node("p", value));
    container.append(area);
}
function metrics(items) {
    if (!Array.isArray(items) || !items.length) return;
    const row = node("div", "", "case-metrics");
    items.forEach(item => {
        if (!item.value || !item.label) return;
        const card = node("div", "", "case-metric");
        card.append(node("strong", item.value), node("span", item.label));
        row.append(card);
    });
    if (row.children.length) container.append(row);
}
function implementation(groups) {
    if (!Array.isArray(groups) || !groups.length) return false;
    const area = node("section", "", "case-implementation");
    area.append(node("h2", "Technical implementation"));
    groups.forEach(group => {
        if (!group.title || !Array.isArray(group.bullets) || !group.bullets.length) return;
        const card = node("div", "", "case-implementation-group");
        card.append(node("h3", group.title));
        const list = node("ul", "", "case-features");
        group.bullets.forEach(item => list.append(node("li", item)));
        card.append(list);
        area.append(card);
    });
    container.append(area);
    return true;
}
function safeLocalImage(path) {
    if (typeof path !== "string" || !/^projects\/[a-z0-9-]+\/[a-zA-Z0-9_./-]+$/.test(path) || path.split("/").includes("..")) return null;
    return "../" + path;
}
function render(project) {
    container.replaceChildren();
    document.title = project.title + " | Austin Thomas";
    document.querySelector('meta[name="description"]').setAttribute("content", project.description || "");
    const category = node("p", project.type, "section-label");
    category.style.marginTop = "28px";
    container.append(category, node("h1", project.title), node("p", project.description, "case-intro"));
    if (project.status) container.append(node("p", project.status, "portfolio-note"));
    const tags = node("div", "", "project-tags");
    (project.tags || []).forEach(tag => tags.append(node("span", tag)));
    container.append(tags);
    metrics(project.metrics);
    section("Business problem", project.problem);
    section("Solution", project.solution);
    section("Technical architecture", project.architecture);
    if (project.pipelineSteps?.length) {
        const flow = node("section");
        flow.append(node("h2", "Workflow overview"));
        const row = node("div", "", "case-flow");
        project.pipelineSteps.forEach((step, i) => {
            if (i) { const arrow = node("span", "→"); arrow.setAttribute("aria-hidden", "true"); row.append(arrow); }
            row.append(node("strong", step));
        });
        flow.append(row); container.append(flow);
    }
    section("My contributions", project.contribution);
    if (!implementation(project.technicalSections)) section("Features", project.features);
    section("Engineering challenges", project.challenges);
    section("Business impact", project.outcome);
    section("Scope and limitations", project.scopeNote);
    const images = project.images || (project.image ? [{src:project.image, alt:project.imageAlt}] : []);
    const validImages = images.filter(image => safeLocalImage(image.src));
    if (validImages.length) {
        const area = node("section"); area.append(node("h2", "Portfolio screenshots"), node("p", project.screenshotNote || "Illustrative screenshots using fictional portfolio data."));
        const gallery = node("div", "", "case-images");
        validImages.forEach(image => {
            const img = node("img");
            img.src = safeLocalImage(image.src);
            img.alt = image.alt || project.title;
            img.loading = "lazy";
            const figure = node("figure"); figure.append(img);
            if (image.caption) figure.append(node("figcaption", image.caption, "portfolio-note"));
            gallery.append(figure);
        });
        area.append(gallery); container.append(area);
    }
    if (project.id !== "quixcard") container.append(node("p", "This case study summarizes the work at a high level; it does not include proprietary implementation code or confidential business data.", "portfolio-note"));
    if (project.link) {
        try {
            const url = new URL(project.link);
            if (url.protocol === "https:") {
                const link = node("a", "Original project repository →", "project-link");
                link.href = url.href; link.target = "_blank"; link.rel = "noopener noreferrer"; container.append(link);
            }
        } catch {}
    }
    const back = node("a", "Explore more projects", "button button-primary");
    back.href = "../index.html#projects"; back.style.marginTop = "32px"; container.append(back);
}
async function main() {
    try {
        const id = new URLSearchParams(location.search).get("id");
        if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error("No valid project selected.");
        const response = await fetch(id + "/project.json");
        if (!response.ok) throw new Error("Project not found.");
        const project = await response.json();
        render({...project, id});
    } catch (error) {
        container.replaceChildren(node("h1", "Project unavailable"), node("p", "Please return to the portfolio and select another project."));
        console.error(error);
    }
}
main();
