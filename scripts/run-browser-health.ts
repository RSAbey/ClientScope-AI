import { BrowserHealthDiagnostics } from "../src/modules/browser-research/browser-health";

async function main() {
  const r = await BrowserHealthDiagnostics.run();
  console.log(
    JSON.stringify(
      {
        overall: r.overallStatus,
        checks: r.checks.map((c) => ({
          id: c.id,
          status: c.status,
          message: c.message,
        })),
        title: r.pageTitle,
        url: r.currentUrl,
      },
      null,
      2
    )
  );
  if (!r.overallPass) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
