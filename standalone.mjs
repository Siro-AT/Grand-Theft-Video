import { readFileSync as read, writeFileSync as write } from "node:fs";
let html = read("dist/index.html", "utf8");
html = html
  .replace(
    /<script[^>]+src="([^"]+)"[^>]*><\/script>/,
    (_, path) =>
      '<script type="module">' +
      read("dist" + path, "utf8").replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(
    /<link[^>]+href="([^"]+\.css)"[^>]*>/,
    (_, path) => "<style>" + read("dist" + path, "utf8") + "</style>",
  );
html += "<!-- " + read("THREE-LICENSE.txt", "utf8") + " -->";
html += "<!-- " + read("ASSETS.md","utf8") + " -->";
write("dist/Studio8501.html", html);
