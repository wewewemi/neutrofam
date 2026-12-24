/* Generates minimal but valid sample PDFs (SDS / TDS / COA) for product downloads */
import fs from "fs";

function buildPdf(lines) {
  const pageLines = lines
    .map((l, i) => {
      const esc = l.text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
      const size = l.size || 11;
      const y = 800 - i * 22;
      return `BT /F1 ${size} Tf 50 ${y} Td (${esc}) Tj ET`;
    })
    .join("\n");

  const objects = [];
  objects[1] = `<< /Type /Catalog /Pages 2 0 R >>`;
  objects[2] = `<< /Type /Pages /Kids [3 0 R] /Count 1 >>`;
  objects[3] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>`;
  objects[4] = `<< /Length ${pageLines.length + 10} >>\nstream\n${pageLines}\nendstream`;
  objects[5] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`;

  let pdf = "%PDF-1.4\n";
  const offsets = [];
  for (let i = 1; i <= 5; i++) {
    offsets[i] = pdf.length;
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefStart = pdf.length;
  pdf += "xref\n0 6\n0000000000 65535 f \n";
  for (let i = 1; i <= 5; i++) {
    pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }
  pdf += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return pdf;
}

const dir = "/home/z/my-project/public/docs";
fs.mkdirSync(dir, { recursive: true });

fs.writeFileSync(
  `${dir}/SDS-sample.pdf`,
  buildPdf([
    { text: "NEUTROFAM - Material Safety Data Sheet (SDS)", size: 16 },
    { text: "Brand: NEUTROFAM | Chemistry Behind Innovation", size: 10 },
    { text: "SAMPLE DOCUMENT - Demo purposes only", size: 9 },
    { text: "" },
    { text: "1. Identification of the substance and company", size: 13 },
    { text: "Product name: [see product page]" },
    { text: "Supplier: NEUTROFAM Chemical Trading (Sample Data)" },
    { text: "Emergency phone: +98 21 0000 0000" },
    { text: "" },
    { text: "2. Hazards identification", size: 13 },
    { text: "Classification according to GHS - see product specific sheet." },
    { text: "May cause skin/eye irritation. Avoid inhalation of dust/vapour." },
    { text: "" },
    { text: "3. Composition / information on ingredients", size: 13 },
    { text: "CAS No. and purity are listed on the product page (sample data)." },
    { text: "" },
    { text: "4. First aid measures", size: 13 },
    { text: "Inhalation: move to fresh air. Skin: wash with plenty of water." },
    { text: "Eyes: rinse with water for 15 minutes, seek medical advice." },
    { text: "" },
    { text: "5. Fire fighting measures", size: 13 },
    { text: "Suitable extinguishing media: CO2, dry chemical, water spray." },
    { text: "" },
    { text: "6. Accidental release measures", size: 13 },
    { text: "Use personal protective equipment. Avoid dust formation." },
    { text: "" },
    { text: "7. Handling and storage", size: 13 },
    { text: "Keep container tightly closed in a dry, well-ventilated place." },
    { text: "" },
    { text: "8. Exposure controls / PPE", size: 13 },
    { text: "Use chemical resistant gloves and safety goggles." },
    { text: "" },
    { text: "9-16. Physical/chemical properties, stability, toxicology,", size: 11 },
    { text: "ecology, disposal, transport, regulations - full sections", size: 11 },
    { text: "are available in the official supplier document on request.", size: 11 },
    { text: "" },
    { text: "NOTE: This is a generated sample document for the demo store.", size: 9 },
  ])
);

fs.writeFileSync(
  `${dir}/TDS-sample.pdf`,
  buildPdf([
    { text: "NEUTROFAM - Technical Data Sheet (TDS)", size: 16 },
    { text: "Brand: NEUTROFAM | Chemistry Behind Innovation", size: 10 },
    { text: "SAMPLE DOCUMENT - Demo purposes only", size: 9 },
    { text: "" },
    { text: "Product: see product page (sample data)", size: 13 },
    { text: "Typical properties:", size: 13 },
    { text: "- Active content: as specified on product page" },
    { text: "- Appearance: as specified (white / liquid / flakes)" },
    { text: "- pH (solution): 6 - 8.5" },
    { text: "- Solubility: soluble / dispersible in water" },
    { text: "- Storage: keep dry, away from direct sunlight" },
    { text: "- Shelf life: 24 months in original sealed packaging" },
    { text: "" },
    { text: "Applications:", size: 13 },
    { text: "Detergents, personal care, industrial cleaning, water treatment." },
    { text: "" },
    { text: "Recommended formulation levels are listed on the product page.", size: 11 },
    { text: "" },
    { text: "NOTE: This is a generated sample document for the demo store.", size: 9 },
  ])
);

fs.writeFileSync(
  `${dir}/COA-sample.pdf`,
  buildPdf([
    { text: "NEUTROFAM - Certificate of Analysis (COA)", size: 16 },
    { text: "Brand: NEUTROFAM | Chemistry Behind Innovation", size: 10 },
    { text: "SAMPLE DOCUMENT - Demo purposes only", size: 9 },
    { text: "" },
    { text: "Batch no: NF-DEMO-001    Production date: 2025-10-01", size: 12 },
    { text: "" },
    { text: "Parameter            Spec              Result", size: 13 },
    { text: "----------------------------------------------------" },
    { text: "Assay (purity)       >= 99.0 %         99.4 %   PASS" },
    { text: "Appearance           as spec           conforms PASS" },
    { text: "pH (5% solution)     6.0 - 8.5         7.2      PASS" },
    { text: "Water content        <= 1.0 %          0.4 %    PASS" },
    { text: "Heavy metals (Pb)    <= 10 ppm         < 5 ppm  PASS" },
    { text: "----------------------------------------------------" },
    { text: "" },
    { text: "QC manager: (signature)   Date: 2025-10-03", size: 12 },
    { text: "" },
    { text: "NOTE: This is a generated sample document for the demo store.", size: 9 },
  ])
);

console.log("Sample PDFs generated:", fs.readdirSync(dir));
