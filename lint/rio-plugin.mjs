// Design-system rules for this repo, loaded by oxlint.config.mts as the "rio" plugin.
// Each rule keeps screens on the tokens and components, so a new screen (by a person or an AI tool)
// cannot drift from the system. The rules read the token names from src/tokens/tokens.css.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const TOKENS_FILE = "src/tokens/tokens.css";
const GUIDE = "docs/components.md";
const PRIMITIVES_DIR = "src/components/primitives/";
const COMPONENTS_DIR = "src/components/";

// Import layers, lowest first. A file may import from its own layer or a lower one, never a higher one.
const LAYERS = ["src/lib", "src/components/primitives", "src/components/onboarding", "src/screens", "src/app"];
// Libraries the design system wraps, the primitive to use in their place, and the only files that may import them.
const WRAPPED = {
  "iconsax-reactjs": {
    use: "Icon from @/components/primitives/icon",
    allowedIn: ["src/components/primitives/icon.tsx"],
  },
};
// Native elements a primitive replaces.
const REBUILT = { button: "Button", progress: "ProgressIndicator" };
// Words that name a page or a look. A primitive is named for what it is.
const PAGE_OR_LOOK = /(Onboarding|Inbox|Checklist|Settings|Primary|Secondary|Ghost|Danger|Large|Small|Blue|Red|Dark|Light)/;
// Boolean props that pick a look. Two can be on at once, so they belong in a variant or size prop.
const LOOK_BOOLEANS = /^(primary|secondary|ghost|danger|outline|small|large|compact|dark|light|rounded|bold)$/;

const rel = (file) => path.relative(process.cwd(), file).split(path.sep).join("/");
const layerOf = (file) => LAYERS.findLastIndex((dir) => file.startsWith(`${dir}/`));
const resolveImport = (spec) => (spec.startsWith("@/") ? `src/${spec.slice(2)}` : null);
const PRIMITIVE_NAMES = existsSync(PRIMITIVES_DIR)
  ? new Set(readdirSync(PRIMITIVES_DIR).filter((f) => f.endsWith(".tsx") && !f.includes(".stories.")).map((f) => f.replace(/\.tsx$/, "")))
  : new Set();

const tokensCss = readFileSync(TOKENS_FILE, "utf8");
const names = (prefix) => new Set([...tokensCss.matchAll(new RegExp(`--${prefix}-([a-z0-9-]+):`, "g"))]
  .map((m) => m[1]).filter((n) => !n.includes("--")));
const COLORS = names("color");
const TEXT_SIZES = names("text");
const RADII = names("radius");

// Class words that are not colours, so the colour check must not flag them.
const TEXT_KEYWORDS = new Set(["left", "right", "center", "justify", "start", "end", "wrap", "nowrap", "balance", "pretty", "ellipsis", "clip"]);
// Border widths and styles, not colours: border-2, border-b, border-b-0, border-x-2, divide-y.
const BORDER_KEYWORDS = /^(0|2|((t|b|l|r|x|y|s|e)(-(0|2))?)|solid|dashed|none|collapse|separate|spacing.*)$/;

// Strips variants (hover:, md:, [&>svg]:) and the important mark from a class.
function utilityOf(token) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) start = i + 1;
  }
  return token.slice(start).replace(/^!|!$/g, "");
}

// True when a string node is a class list: a className value, or an argument of cn().
function inClassContext(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type === "JSXAttribute") return p.name?.name === "className";
    if (p.type === "CallExpression") return p.callee?.name === "cn";
    if (p.type === "JSXElement" || p.type === "Program" || p.type === "FunctionDeclaration") return false;
  }
  return false;
}

// Calls check(node, text) for every class string in the file.
function eachClassString(check) {
  return {
    Literal(node) { if (typeof node.value === "string" && inClassContext(node)) check(node, node.value); },
    TemplateElement(node) { if (inClassContext(node)) check(node, node.value.raw); },
  };
}

const classes = (text) => text.split(/\s+/).filter(Boolean);

const noArbitraryValue = {
  meta: { type: "problem", schema: [], docs: { description: "Classes use token steps, not one-off values in brackets." } },
  create(context) {
    return eachClassString((node, text) => {
      for (const token of classes(text)) {
        if (/\[[^\]]*\]/.test(utilityOf(token))) {
          context.report({ node, message: `"${token}" is a one-off value. Use a token step from ${TOKENS_FILE}. If a value is missing, add a token there first.` });
        }
      }
    });
  },
};

const knownColor = {
  meta: { type: "problem", schema: [], docs: { description: "Colour, type and radius classes name a token." } },
  create(context) {
    return eachClassString((node, text) => {
      for (const token of classes(text)) {
        const util = utilityOf(token).replace(/\/\d+$/, "");
        const m = util.match(/^(bg|text|border|ring|outline|fill|stroke|divide|placeholder|accent|caret|decoration)-(.+)$/);
        const r = util.match(/^rounded(?:-[trblse]{1,2})?-(.+)$/);
        let bad = false;
        if (m) {
          const [, kind, value] = m;
          if (kind === "text") bad = !COLORS.has(value) && !TEXT_SIZES.has(value) && !TEXT_KEYWORDS.has(value);
          else if (kind === "border" || kind === "ring" || kind === "outline" || kind === "divide") bad = !COLORS.has(value) && !BORDER_KEYWORDS.test(value) && !/^\d+$/.test(value) && !/^offset-/.test(value);
          else if (kind === "bg") bad = !COLORS.has(value) && !/^(none|fixed|local|scroll|clip-.*|origin-.*|repeat.*|no-repeat|cover|contain|center|top|bottom|left|right)$/.test(value);
          else bad = !COLORS.has(value);
        }
        if (r && !RADII.has(r[1]) && r[1] !== "none") bad = true;
        if (bad) {
          context.report({ node, message: `"${token}" is not a token. Use a colour, type or radius name from ${TOKENS_FILE}.` });
        }
      }
    });
  },
};

const noRawColor = {
  meta: { type: "problem", schema: [], docs: { description: "Colour values live only in the token file." } },
  create(context) {
    const RAW = /#[0-9a-f]{3,8}\b|\b(rgb|rgba|hsl|hsla|oklch|oklab)\(/i;
    const check = (node, text) => {
      if (RAW.test(text)) context.report({ node, message: `Raw colour "${text.match(RAW)[0]}". Use a token class, for example bg-bg-surface or text-text-secondary.` });
    };
    return {
      Literal(node) { if (typeof node.value === "string") check(node, node.value); },
      TemplateElement(node) { check(node, node.value.raw); },
    };
  },
};

const noInlineStyle = {
  meta: { type: "problem", schema: [], docs: { description: "Styling comes from classes, not the style prop." } },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name?.name !== "style") return;
        const obj = node.value?.expression;
        const onlyVars = obj?.type === "ObjectExpression" && obj.properties.every((p) => p.key && String(p.key.value ?? p.key.name).startsWith("--"));
        if (!onlyVars) context.report({ node, message: "Use token classes, not the style prop. A style prop may only set CSS variables." });
      },
    };
  },
};

const noRebuiltPrimitives = {
  meta: { type: "problem", schema: [], docs: { description: "Screens use the primitive, not the native element it replaces." } },
  create(context) {
    const file = rel(context.filename);
    if (file.startsWith(PRIMITIVES_DIR)) return {};
    // A disclosure header (<button aria-expanded>) opens content and takes no action, so it is not a Button.
    // Components may own one. Screens may not.
    const isDisclosure = (node) =>
      node.name?.name === "button" && node.attributes.some((a) => a.type === "JSXAttribute" && a.name?.name === "aria-expanded");
    return {
      JSXOpeningElement(node) {
        const use = REBUILT[node.name?.name];
        if (use && file.startsWith(COMPONENTS_DIR) && isDisclosure(node)) return;
        if (use) context.report({ node, message: `<${node.name.name}> rebuilds a primitive. Use <${use}> from @/components/primitives. It owns size, colour, focus and states. See ${GUIDE}.` });
      },
    };
  },
};

const oneWayImports = {
  meta: { type: "problem", schema: [], docs: { description: "Imports go down the layers: app, then onboarding components, then primitives, then lib." } },
  create(context) {
    const from = rel(context.filename);
    const fromLayer = layerOf(from);
    if (fromLayer < 0) return {};
    return {
      ImportDeclaration(node) {
        const target = resolveImport(node.source.value);
        if (!target) return;
        const toLayer = layerOf(`${target}/`);
        if (toLayer > fromLayer) {
          context.report({ node, message: `${LAYERS[fromLayer]} sits below ${LAYERS[toLayer]} and cannot import from it. Pass what this needs through props, or move the shared part down a layer.` });
        }
      },
    };
  },
};

const wrappedLibraries = {
  meta: { type: "problem", schema: [], docs: { description: "Only the primitive that wraps a library imports it." } },
  create(context) {
    const file = rel(context.filename);
    return {
      ImportDeclaration(node) {
        const wrapped = WRAPPED[node.source.value];
        if (wrapped && !wrapped.allowedIn.includes(file)) {
          context.report({ node, message: `${node.source.value} is wrapped by the design system. Use ${wrapped.use}.` });
        }
      },
    };
  },
};

const iconOnlyLabel = {
  meta: { type: "problem", schema: [], docs: { description: "A button that shows only an icon has an aria-label." } },
  create(context) {
    return {
      JSXElement(node) {
        const name = node.openingElement.name?.name;
        if (name !== "Button" && name !== "button") return;
        const kids = node.children.filter((c) => !(c.type === "JSXText" && !c.value.trim()));
        const onlyIcon = kids.length === 1 && kids[0].type === "JSXElement" && /Icon$/.test(kids[0].openingElement.name?.name ?? "");
        const label = node.openingElement.attributes.some((a) => a.type === "JSXAttribute" && ["aria-label", "aria-labelledby"].includes(a.name?.name));
        if (onlyIcon && !label) context.report({ node: node.openingElement, message: `<${name}> shows only an icon, so a screen reader has nothing to say. Add an aria-label that names the action.` });
      },
    };
  },
};

const noImportant = {
  meta: { type: "problem", schema: [], docs: { description: "No !important classes." } },
  create(context) {
    return eachClassString((node, text) => {
      for (const token of classes(text)) {
        const util = token.slice(token.lastIndexOf(":") + 1);
        if (util.startsWith("!") || util.endsWith("!")) context.report({ node, message: `"${token}" forces a style with !important. Change the class it fights, or add a variant to the component.` });
      }
    });
  },
};

const noReachIn = {
  meta: { type: "problem", schema: [], docs: { description: "No selectors that style a component's inside from outside." } },
  create(context) {
    if (rel(context.filename).startsWith(COMPONENTS_DIR)) return {};
    return eachClassString((node, text) => {
      for (const token of classes(text)) {
        if (/\[&|^\*{1,2}:|^has-|^group-|^peer-/.test(token)) context.report({ node, message: `"${token}" styles the inside of a component from outside. Add a prop or a variant to the component.` });
      }
    });
  },
};

const useCn = {
  meta: { type: "problem", schema: [], docs: { description: "Class lists are joined with cn(), not template literals." } },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name?.name === "className" && node.value?.expression?.type === "TemplateLiteral" && node.value.expression.expressions.length) {
          context.report({ node, message: "className is built with a template literal. Join classes with cn() from @/lib/cn." });
        }
      },
    };
  },
};

const closedVariants = {
  meta: { type: "problem", schema: [], docs: { description: "Looks are values of a variant or size prop, not booleans." } },
  create(context) {
    if (!rel(context.filename).startsWith(COMPONENTS_DIR)) return {};
    return {
      TSPropertySignature(node) {
        const name = node.key?.name;
        if (name && LOOK_BOOLEANS.test(name) && node.typeAnnotation?.typeAnnotation?.type === "TSBooleanKeyword") {
          context.report({ node, message: `"${name}" is a boolean for one look, so two can be on at once. Make it a value of a variant or size prop.` });
        }
      },
    };
  },
};

const primitiveNaming = {
  meta: { type: "problem", schema: [], docs: { description: "Primitives are named for what they are, not for a page or a look." } },
  create(context) {
    const file = rel(context.filename);
    if (!file.startsWith(PRIMITIVES_DIR) || file.includes(".stories.")) return {};
    return {
      Program(node) {
        const base = path.basename(file, ".tsx").split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");
        if (PAGE_OR_LOOK.test(base)) context.report({ node, message: `${base} is named after a page or a look. Name the primitive for what it is and move the look into a variant prop.` });
      },
    };
  },
};

const noDuplicatePrimitives = {
  meta: { type: "problem", schema: [], docs: { description: "No second component with a primitive's name." } },
  create(context) {
    const file = rel(context.filename);
    if (file.startsWith(PRIMITIVES_DIR) || !file.startsWith("src/")) return {};
    return {
      Program(node) {
        const base = path.basename(file).replace(/\.(stories\.)?tsx?$/, "");
        if (PRIMITIVE_NAMES.has(base)) context.report({ node, message: `${file} has the same name as the primitive in ${PRIMITIVES_DIR}${base}.tsx. Use the primitive, or name this file for what it adds.` });
      },
    };
  },
};

const indexInSync = {
  meta: { type: "problem", schema: [], docs: { description: "Every component has an entry in docs/components.md." } },
  create(context) {
    const file = rel(context.filename);
    if (!file.startsWith(COMPONENTS_DIR) || !file.endsWith(".tsx") || file.includes(".stories.")) return {};
    return {
      Program(node) {
        const doc = existsSync(GUIDE) ? readFileSync(GUIDE, "utf8") : "";
        if (!doc.includes(file)) context.report({ node, message: `${file} has no entry in ${GUIDE}. Add one that says what it is for, when not to use it, and its props.` });
      },
    };
  },
};

const preferShorthand = {
  meta: { type: "problem", schema: [], docs: { description: "Use size-N for squares and dvh for full height." } },
  create(context) {
    return eachClassString((node, text) => {
      const list = classes(text);
      for (const token of list) {
        const util = utilityOf(token);
        const w = util.match(/^w-(.+)$/);
        if (w && list.some((t) => utilityOf(t) === `h-${w[1]}` && t.slice(0, t.length - utilityOf(t).length) === token.slice(0, token.length - util.length))) {
          context.report({ node, message: `"${token}" and h-${w[1]} make a square. Use size-${w[1]}.` });
        }
        if (/^(min-|max-)?h-screen$/.test(util)) context.report({ node, message: `"${token}" ignores mobile browser bars. Use ${util.replace("screen", "dvh")}.` });
      }
    });
  },
};

// A className on a design-system component may only place it. Its look comes from props.
const PLACEMENT = /^(-?m[trblxyse]?-|w-full$|w-auto$|self-|justify-self-|place-self-|order-|col-|row-|flex-|grow|shrink|basis-|hidden$|block$|inline|relative$|absolute$|sticky$|z-|top-|bottom-|left-|right-|inset-|sr-only$)/;
const SYSTEM_COMPONENTS = new Set(["Button", "Badge", "ChecklistItem", "ProgressIndicator", "StatusBanner", "EmptyState", "SetupCard", "TextField", "ChoiceGroup"]);

const placementOnly = {
  meta: { type: "problem", schema: [], docs: { description: "A className on a design-system component only places it." } },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (!SYSTEM_COMPONENTS.has(node.name?.name)) return;
        const attr = node.attributes.find((a) => a.type === "JSXAttribute" && a.name?.name === "className");
        const text = attr?.value?.type === "Literal" ? attr.value.value : attr?.value?.expression?.type === "Literal" ? attr.value.expression.value : null;
        if (typeof text !== "string") return;
        for (const token of classes(text)) {
          if (!PLACEMENT.test(utilityOf(token))) {
            context.report({ node: attr, message: `"${token}" restyles <${node.name.name}>. Use its props for size, variant and status. className may only set margin, w-full or w-auto, position, or grid and flex placement. Put other widths, such as max-w-sm or w-60, on a wrapper div. See ${GUIDE}.` });
          }
        }
      },
    };
  },
};

// A scroll area that adds its scrollbar only when content overflows shifts the layout sideways. scroll-stable reserves the gutter.
const stableScroll = {
  meta: { type: "problem", schema: [], docs: { description: "Vertical scroll areas reserve the scrollbar gutter." } },
  create(context) {
    return eachClassString((node, text) => {
      const bad = classes(text).map(utilityOf).find((c) => c === "overflow-y-auto" || c === "overflow-auto" || c === "overflow-y-scroll");
      if (bad) context.report({ node, message: `"${bad}" adds a scrollbar that shifts the layout. Use scroll-stable, which reserves the gutter.` });
    });
  },
};

export default {
  meta: { name: "rio" },
  rules: {
    "no-arbitrary-value": noArbitraryValue,
    "known-token": knownColor,
    "no-raw-color": noRawColor,
    "no-inline-style": noInlineStyle,
    "no-rebuilt-primitives": noRebuiltPrimitives,
    "one-way-imports": oneWayImports,
    "wrapped-libraries": wrappedLibraries,
    "icon-only-label": iconOnlyLabel,
    "no-important": noImportant,
    "no-reach-in": noReachIn,
    "use-cn": useCn,
    "closed-variants": closedVariants,
    "primitive-naming": primitiveNaming,
    "no-duplicate-primitives": noDuplicatePrimitives,
    "index-in-sync": indexInSync,
    "prefer-shorthand": preferShorthand,
    "placement-only": placementOnly,
    "stable-scroll": stableScroll,
  },
};
