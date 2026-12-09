// Generates docs/api-reference.md from src/docs/openapi.yaml.
// Run: npm run docs:api
const fs = require('fs');
const path = require('path');
const yaml = require('yaml');

const SPEC = path.join(__dirname, '..', 'src', 'docs', 'openapi.yaml');
const OUT = path.join(__dirname, '..', 'docs', 'api-reference.md');

function main() {
  const spec = yaml.parse(fs.readFileSync(SPEC, 'utf8'));
  let md = `# API Reference\n\n`;
  md += `Auto-generated from the OpenAPI specification (${spec.info.title} v${spec.info.version}).\n\n`;
  md += `${spec.info.description}\n\n`;

  for (const [route, methods] of Object.entries(spec.paths)) {
    for (const [method, op] of Object.entries(methods)) {
      if (!['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(method)) continue;
      md += `## ${method.toUpperCase()} ${route}\n\n`;
      if (op.summary) md += `**Summary:** ${op.summary}\n\n`;
      if (op.description) md += `${op.description}\n\n`;
      if (op.parameters && op.parameters.length) {
        md += '### Parameters\n\n| Name | In | Required | Type | Description |\n';
        md += '|------|----|----------|------|-------------|\n';
        for (const p of op.parameters) {
          md += `| ${p.name} | ${p.in} | ${p.required ? 'Yes' : 'No'} | ${p.schema?.type || 'string'} | ${p.description || ''} |\n`;
        }
        md += '\n';
      }
      if (op.requestBody) {
        md += '### Request body\n\n';
        const content = op.requestBody.content || {};
        for (const [ct, media] of Object.entries(content)) {
          md += `- Content-Type: ${ct}\n`;
          const ex = media.example || (media.schema && media.schema.example);
          if (ex !== undefined) md += `  - Example: \`${JSON.stringify(ex)}\`\n`;
        }
        md += '\n';
      }
      if (op.responses) {
        md += '### Responses\n\n';
        for (const [code, resp] of Object.entries(op.responses)) {
          md += `- **${code}** ${resp.description || ''}\n`;
        }
        md += '\n';
      }
      md += '---\n\n';
    }
  }

  fs.writeFileSync(OUT, md);
  console.log(`Wrote ${OUT}.`);
}

main();
