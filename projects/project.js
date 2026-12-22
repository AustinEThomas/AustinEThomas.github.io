"use strict";
const container = document.getElementById("caseStudy");
function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
}
function section(title, value, parent = container) {
    if (!value || (Array.isArray(value) && !value.length)) return;
    const area = node("section");
    area.append(node("h2", title));
    if (Array.isArray(value)) {
        const list = node("ul", "", "case-features");
        value.forEach(item => list.append(node("li", item)));
        area.append(list);
    } else area.append(node("p", value));
    parent.append(area);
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
    area.id = "technical-details";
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
function screenshot(image, project, cover = false) {
    const figure = node("figure", "", "case-shot");
    const title = image.title || image.label || (cover ? "Application preview" : "Application screenshot");
    if (!cover) figure.append(node("h3", title));
    const link = node("a");
    link.href = safeLocalImage(image.src);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", "Open full-size image: " + title + " (new tab)");
    const img = node("img");
    img.src = link.href;
    img.alt = image.alt || title;
    img.loading = cover ? "eager" : "lazy";
    img.decoding = "async";
    if (cover) img.fetchPriority = "high";
    link.append(img);
    const full = node("a", "View full-size image ↗", "image-open");
    full.href = link.href; full.target = "_blank"; full.rel = "noopener noreferrer";
    figure.append(link, full);
    if (cover) figure.append(node("h2", title));
    if (image.caption) figure.append(node("figcaption", image.caption));
    return figure;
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
    const images = Array.isArray(project.images) && project.images.length ? project.images : (project.image ? [{src:project.image, alt:project.imageAlt}] : []);
    const validImages = images.filter(image => image && safeLocalImage(image.src));
    if (validImages.length) {
        const cover = node("section", "", "case-cover");
        cover.append(screenshot(validImages[0], project, true));
        if (project.screenshotNote) cover.append(node("p", project.screenshotNote, "case-visual-note"));
        container.append(cover);
    }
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
    const jump = node("nav", "", "case-jump");
    jump.setAttribute("aria-label", "Case study sections");
    const destinations = [["Overview", "overview"]];
    if (validImages.length > 1) destinations.push(["Visual walkthrough", "walkthrough"]);
    destinations.push(["Architecture & implementation", "architecture"]);
    destinations.forEach(([label, id]) => {
        const link = node("a", label); link.href = "#" + id; jump.append(link);
    });
    container.append(jump);
    metrics(project.metrics);
    const summary = node("div", "", "case-summary");
    summary.id = "overview";
    section("My contributions", project.contribution, summary);
    section("Business impact", project.outcome, summary);
    if (summary.children.length) container.append(summary);
    section("Business problem", project.problem);
    section("Solution", project.solution);
    if (validImages.length > 1) {
        const area = node("section", "", "case-walkthrough");
        area.id = "walkthrough";
        area.append(node("h2", "Visual walkthrough"));
        validImages.slice(1).forEach(image => area.append(screenshot(image, project)));
        container.append(area);
    }
    const architecture = node("section");
    architecture.id = "architecture";
    architecture.append(node("h2", "Technical architecture"), node("p", project.architecture || ""));
    container.append(architecture);
    if (!implementation(project.technicalSections)) section("Features", project.features);
    section("Engineering challenges", project.challenges);
    section("Scope and limitations", project.scopeNote);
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
        if (id === "fanuc-alerting") {
            location.replace("?id=notification-scheduler");
            return;
        }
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
