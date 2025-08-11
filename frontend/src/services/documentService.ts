import { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, Header, Footer, AlignmentType, WidthType, BorderStyle, HeadingLevel, ImageRun } from 'docx';

interface ReportData {
  title: string;
  projectReference: string;
  documentReference: string;
  date: string;
  client: string;
  revision: string;
  preparedBy: string;
  technicalLead: string;
  projectManager: string;
  clientPM: string;
  purpose: string;
  scope: string;
  signalTestData: any[];
  modbusDigitalData: any[];
  modbusAnalogueData: any[];
}

export class DocumentService {
  private static createHeader(): Header {
    return new Header({
      children: [
        new Table({
          width: {
            size: 100,
            type: WidthType.PERCENTAGE,
          },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 1 },
            bottom: { style: BorderStyle.SINGLE, size: 1 },
            left: { style: BorderStyle.SINGLE, size: 1 },
            right: { style: BorderStyle.SINGLE, size: 1 },
          },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: "CULLY",
                          bold: true,
                          size: 24,
                          color: "2563eb",
                        }),
                      ],
                      alignment: AlignmentType.CENTER,
                    }),
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: "Your Partner in Water Excellence",
                          size: 16,
                          color: "6b7280",
                        }),
                      ],
                      alignment: AlignmentType.CENTER,
                    }),
                  ],
                  width: {
                    size: 30,
                    type: WidthType.PERCENTAGE,
                  },
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: "SYSTEM ACCEPTANCE TEST",
                          bold: true,
                          size: 20,
                        }),
                      ],
                      alignment: AlignmentType.CENTER,
                    }),
                  ],
                  width: {
                    size: 70,
                    type: WidthType.PERCENTAGE,
                  },
                }),
              ],
            }),
          ],
        }),
      ],
    });
  }

  private static createFooter(documentReference: string, revision: string): Footer {
    return new Footer({
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text: `${documentReference} / ${revision} / Page `,
              size: 18,
            }),
            new TextRun({
              text: "PAGE_NUMBER",
              size: 18,
            }),
          ],
          alignment: AlignmentType.CENTER,
        }),
      ],
    });
  }

  private static createDocumentInfoTable(data: ReportData): Table {
    return new Table({
      width: {
        size: 100,
        type: WidthType.PERCENTAGE,
      },
      borders: {
        top: { style: BorderStyle.SINGLE, size: 1 },
        bottom: { style: BorderStyle.SINGLE, size: 1 },
        left: { style: BorderStyle.SINGLE, size: 1 },
        right: { style: BorderStyle.SINGLE, size: 1 },
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ text: "Document Title", style: "TableHeader" })],
              shading: { fill: "dbeafe" },
            }),
            new TableCell({
              children: [new Paragraph({ text: data.title })],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ text: "Project Reference", style: "TableHeader" })],
              shading: { fill: "dbeafe" },
            }),
            new TableCell({
              children: [new Paragraph({ text: data.projectReference })],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ text: "Document Reference", style: "TableHeader" })],
              shading: { fill: "dbeafe" },
            }),
            new TableCell({
              children: [new Paragraph({ text: data.documentReference })],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ text: "Date", style: "TableHeader" })],
              shading: { fill: "dbeafe" },
            }),
            new TableCell({
              children: [new Paragraph({ text: data.date })],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ text: "Prepared For", style: "TableHeader" })],
              shading: { fill: "dbeafe" },
            }),
            new TableCell({
              children: [new Paragraph({ text: data.client })],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ text: "Revision", style: "TableHeader" })],
              shading: { fill: "dbeafe" },
            }),
            new TableCell({
              children: [new Paragraph({ text: data.revision })],
            }),
          ],
        }),
      ],
    });
  }

  private static createSignalTestTable(title: string, data: any[]): Table {
    const headerRow = new TableRow({
      children: [
        new TableCell({ children: [new Paragraph({ text: "S. No.", style: "TableHeader" })] }),
        new TableCell({ children: [new Paragraph({ text: "Rack No.", style: "TableHeader" })] }),
        new TableCell({ children: [new Paragraph({ text: "Module Position", style: "TableHeader" })] }),
        new TableCell({ children: [new Paragraph({ text: "Signal TAG", style: "TableHeader" })] }),
        new TableCell({ children: [new Paragraph({ text: "Signal Description", style: "TableHeader" })] }),
        new TableCell({ children: [new Paragraph({ text: "Result", style: "TableHeader" })] }),
        new TableCell({ children: [new Paragraph({ text: "Punch Item", style: "TableHeader" })] }),
        new TableCell({ children: [new Paragraph({ text: "Verified By", style: "TableHeader" })] }),
        new TableCell({ children: [new Paragraph({ text: "Comment", style: "TableHeader" })] }),
      ],
    });

    const dataRows = data.map((row, index) => 
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ text: (index + 1).toString() })] }),
          new TableCell({ children: [new Paragraph({ text: row.rackNo || "" })] }),
          new TableCell({ children: [new Paragraph({ text: row.modulePosition || "" })] }),
          new TableCell({ children: [new Paragraph({ text: row.signalTag || "" })] }),
          new TableCell({ children: [new Paragraph({ text: row.signalDescription || "" })] }),
          new TableCell({ children: [new Paragraph({ text: row.result || "" })] }),
          new TableCell({ children: [new Paragraph({ text: row.punchItem || "" })] }),
          new TableCell({ children: [new Paragraph({ text: row.verifiedBy || "" })] }),
          new TableCell({ children: [new Paragraph({ text: row.comment || "" })] }),
        ],
      })
    );

    return new Table({
      width: {
        size: 100,
        type: WidthType.PERCENTAGE,
      },
      borders: {
        top: { style: BorderStyle.SINGLE, size: 1 },
        bottom: { style: BorderStyle.SINGLE, size: 1 },
        left: { style: BorderStyle.SINGLE, size: 1 },
        right: { style: BorderStyle.SINGLE, size: 1 },
      },
      rows: [headerRow, ...dataRows],
    });
  }

  public static async generateSATReport(data: ReportData): Promise<Blob> {
    const doc = new Document({
      styles: {
        paragraphStyles: [
          {
            id: "TableHeader",
            name: "Table Header",
            basedOn: "Normal",
            next: "Normal",
            run: {
              bold: true,
              size: 20,
            },
          },
        ],
      },
      sections: [
        {
          headers: {
            default: this.createHeader(),
          },
          footers: {
            default: this.createFooter(data.documentReference, data.revision),
          },
          children: [
            // Title Page
            new Paragraph({
              children: [
                new TextRun({
                  text: data.title,
                  bold: true,
                  size: 32,
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 400 },
            }),

            // Document Information
            new Paragraph({
              text: "1. DOCUMENT INFORMATION",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 },
            }),
            this.createDocumentInfoTable(data),

            // Introduction
            new Paragraph({
              text: "2. INTRODUCTION",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 },
            }),
            new Paragraph({
              text: "2.1 Purpose",
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 100 },
            }),
            new Paragraph({
              text: data.purpose,
              spacing: { after: 200 },
            }),
            new Paragraph({
              text: "2.2 Scope",
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 100 },
            }),
            new Paragraph({
              text: data.scope,
              spacing: { after: 400 },
            }),

            // Signal Tests
            new Paragraph({
              text: "5. SIGNAL TESTS",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 },
            }),
            new Paragraph({
              text: "5.1 Digital Module Signals",
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 100 },
            }),
            this.createSignalTestTable("Digital Module Signals", data.signalTestData),
          ],
        },
      ],
    });

    return await Packer.toBlob(doc);
  }

  public static downloadDocument(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
}
