const generatorSecret = "TIME_MANAGER_2026";
const form = document.getElementById("generatorForm");
const ownerInput = document.getElementById("ownerInput");
const licenseOutput = document.getElementById("licenseOutput");
const copyLicense = document.getElementById("copyLicense");

function buildLicense(owner) {
  return formatLicenseKey(md5(`${generatorSecret}:${owner.trim().toLowerCase()}`));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  licenseOutput.value = buildLicense(ownerInput.value);
  licenseOutput.focus();
  licenseOutput.select();
});

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  licenseOutput.focus();
  licenseOutput.select();
  licenseOutput.setSelectionRange(0, text.length);
  return document.execCommand("copy");
}

copyLicense.addEventListener("click", async () => {
  const value = licenseOutput.value;
  if (!value || value === "等待生成") {
    return;
  }

  try {
    const copied = await copyText(value);
    if (!copied) {
      throw new Error("Copy command returned false");
    }
    copyLicense.textContent = "已复制";
    setTimeout(() => {
      copyLicense.textContent = "复制 License";
    }, 1200);
  } catch {
    licenseOutput.focus();
    licenseOutput.select();
    copyLicense.textContent = "已选中，请按 Ctrl+C";
    setTimeout(() => {
      copyLicense.textContent = "复制 License";
    }, 2200);
  }
});

licenseOutput.addEventListener("click", () => {
  if (licenseOutput.value && licenseOutput.value !== "等待生成") {
    licenseOutput.select();
  }
});
