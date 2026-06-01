import {
  Document, Packer, Paragraph, TextRun,
  Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, ShadingType,
  HeadingLevel,
} from 'docx';

// MVP: hardcodirani podatki hišnika (v fazi 2 iz profila)
const HISNIK = {
  ime: 'Janez Vzdrževalec s.p.',
  naslov: 'Ulica vzdrževanja 1, 6000 Koper',
  telefon: '041 000 000',
  email: 'janez@hisnik.si',
  davcna: 'SI12345678',
};

export async function handleGenerate(c) {
  const ponudba = await c.req.json();

  if (!ponudba?.postavke?.length) {
    return c.text('Ponudba nima postavk.', 400);
  }

  try {
    const doc = buildDocument(ponudba);
    const buffer = await Packer.toBuffer(doc);

    return new Response(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${ponudba.stevilka || 'ponudba'}.docx"`,
      },
    });
  } catch (err) {
    console.error('Generate error:', err);
    return c.text(`Napaka pri generiranju: ${err.message}`, 500);
  }
}

function buildDocument(ponudba) {
  const border = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
  const borders = { top: border, bottom: border, left: border, right: border };
  const cellMargins = { top: 60, bottom: 60, left: 100, right: 100 };

  // Izračuni
  const skupajBrezDDV = ponudba.postavke.reduce(
    (sum, p) => sum + (p.kolicina * p.cena_enoto), 0
  );
  const ddvStopnja = ponudba.ddv_stopnja || 22;
  const ddv = skupajBrezDDV * (ddvStopnja / 100);
  const skupajZDDV = skupajBrezDDV + ddv;

  // Veljavnost
  const datum = ponudba.datum || new Date().toISOString().split('T')[0];
  const veljavnostDni = ponudba.veljavnost_dni || 30;
  const veljavnostDo = new Date(
    new Date(datum).getTime() + veljavnostDni * 86400000
  ).toISOString().split('T')[0];

  // Table column widths (A4 content = 9026 DXA)
  // Zap | Opis | Kol | Enota | Cena | Skupaj
  const colWidths = [600, 4026, 900, 900, 1200, 1400];

  // Header row
  const headerCells = ['Zap.', 'Opis', 'Kol.', 'Enota', 'Cena/enoto', 'Skupaj'].map(
    (text, i) => new TableCell({
      borders,
      width: { size: colWidths[i], type: WidthType.DXA },
      margins: cellMargins,
      shading: { fill: 'E8E8E8', type: ShadingType.CLEAR },
      children: [new Paragraph({
        children: [new TextRun({ text, bold: true, size: 20, font: 'Arial' })],
        alignment: i >= 2 ? AlignmentType.RIGHT : AlignmentType.LEFT,
      })],
    })
  );

  // Data rows
  const dataRows = ponudba.postavke.map((p, i) => {
    const skupaj = (p.kolicina * p.cena_enoto).toFixed(2);
    const values = [
      String(i + 1),
      p.opis,
      String(p.kolicina),
      p.enota,
      Number(p.cena_enoto).toFixed(2) + ' €',
      skupaj + ' €',
    ];
    return new TableRow({
      children: values.map((text, j) => new TableCell({
        borders,
        width: { size: colWidths[j], type: WidthType.DXA },
        margins: cellMargins,
        children: [new Paragraph({
          children: [new TextRun({ text, size: 20, font: 'Arial' })],
          alignment: j >= 2 ? AlignmentType.RIGHT : AlignmentType.LEFT,
        })],
      })),
    });
  });

  // Totals rows (right-aligned in last 2 columns)
  const makeTotalRow = (label, value, bold = false) => {
    const emptyCells = [0, 1, 2, 3].map(i => new TableCell({
      borders: { top: border, bottom: border, left: border, right: border },
      width: { size: colWidths[i], type: WidthType.DXA },
      margins: cellMargins,
      children: [new Paragraph({ children: [] })],
    }));
    return new TableRow({
      children: [
        ...emptyCells,
        new TableCell({
          borders,
          width: { size: colWidths[4], type: WidthType.DXA },
          margins: cellMargins,
          children: [new Paragraph({
            children: [new TextRun({ text: label, bold, size: 20, font: 'Arial' })],
            alignment: AlignmentType.RIGHT,
          })],
        }),
        new TableCell({
          borders,
          width: { size: colWidths[5], type: WidthType.DXA },
          margins: cellMargins,
          shading: bold ? { fill: 'E8E8E8', type: ShadingType.CLEAR } : undefined,
          children: [new Paragraph({
            children: [new TextRun({ text: value, bold, size: 20, font: 'Arial' })],
            alignment: AlignmentType.RIGHT,
          })],
        }),
      ],
    });
  };

  const doc = new Document({
    styles: {
      default: { document: { run: { font: 'Arial', size: 22 } } },
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 }, // A4
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        },
      },
      children: [
        // === GLAVA: podatki hišnika ===
        new Paragraph({
          children: [new TextRun({ text: HISNIK.ime, bold: true, size: 28, font: 'Arial' })],
        }),
        new Paragraph({
          children: [new TextRun({ text: HISNIK.naslov, size: 20, font: 'Arial', color: '666666' })],
        }),
        new Paragraph({
          children: [new TextRun({
            text: `Tel: ${HISNIK.telefon} | Email: ${HISNIK.email} | ID: ${HISNIK.davcna}`,
            size: 18, font: 'Arial', color: '666666',
          })],
          spacing: { after: 200 },
        }),
        // Črta
        new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '333333', space: 1 } },
          spacing: { after: 400 },
          children: [],
        }),

        // === NASLOV ===
        new Paragraph({
          children: [new TextRun({ text: 'PONUDBA', bold: true, size: 36, font: 'Arial' })],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [new TextRun({
            text: `Številka: ${ponudba.stevilka}`,
            size: 22, font: 'Arial',
          })],
        }),
        new Paragraph({
          children: [new TextRun({
            text: `Datum: ${formatDate(datum)} | Veljavnost do: ${formatDate(veljavnostDo)}`,
            size: 20, font: 'Arial', color: '666666',
          })],
          spacing: { after: 300 },
        }),

        // === STRANKA ===
        new Paragraph({
          children: [new TextRun({ text: 'Naročnik:', bold: true, size: 22, font: 'Arial' })],
          spacing: { after: 60 },
        }),
        new Paragraph({
          children: [new TextRun({ text: ponudba.stranka?.ime || '', size: 22, font: 'Arial' })],
        }),
        new Paragraph({
          children: [new TextRun({
            text: ponudba.stranka?.naslov || '',
            size: 20, font: 'Arial', color: '666666',
          })],
        }),
        ...(ponudba.stranka?.telefon ? [new Paragraph({
          children: [new TextRun({
            text: `Tel: ${ponudba.stranka.telefon}`,
            size: 20, font: 'Arial', color: '666666',
          })],
        })] : []),
        new Paragraph({ children: [], spacing: { after: 300 } }),

        // === TABELA POSTAVK ===
        new Table({
          width: { size: 9026, type: WidthType.DXA },
          columnWidths: colWidths,
          rows: [
            new TableRow({ children: headerCells }),
            ...dataRows,
            makeTotalRow('Skupaj brez DDV:', skupajBrezDDV.toFixed(2) + ' €'),
            makeTotalRow(`DDV ${ddvStopnja}%:`, ddv.toFixed(2) + ' €'),
            makeTotalRow('SKUPAJ Z DDV:', skupajZDDV.toFixed(2) + ' €', true),
          ],
        }),

        // === OPOMBE ===
        ...(ponudba.opombe ? [
          new Paragraph({ children: [], spacing: { before: 300 } }),
          new Paragraph({
            children: [new TextRun({ text: 'Opombe:', bold: true, size: 22, font: 'Arial' })],
            spacing: { after: 60 },
          }),
          new Paragraph({
            children: [new TextRun({ text: ponudba.opombe, size: 20, font: 'Arial', color: '444444' })],
          }),
        ] : []),

        // === PODPIS ===
        new Paragraph({ children: [], spacing: { before: 600 } }),
        new Paragraph({
          children: [new TextRun({ text: '____________________________', size: 20, font: 'Arial' })],
        }),
        new Paragraph({
          children: [new TextRun({ text: HISNIK.ime, size: 20, font: 'Arial', color: '666666' })],
        }),
      ],
    }],
  });

  return doc;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}
