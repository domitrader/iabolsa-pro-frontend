import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generatePortfolioPDF = (portfolio, currentPrices, dividendsData = {}) => {
    console.log("Generate PDF for", portfolio.name);

    const doc = new jsPDF();
    const currentDate = new Date().toLocaleDateString();

    const calculateAccumulatedDividends = (holding) => {
        if (!dividendsData[holding.symbol] || !holding.date) return 0;
        const purchaseDate = new Date(holding.date);
        const holdingDivs = dividendsData[holding.symbol].filter(d => new Date(d.date) >= purchaseDate);
        const totalPerShare = holdingDivs.reduce((sum, d) => sum + d.amount, 0);
        return totalPerShare * holding.shares;
    };

    // -- Header --
    doc.setFontSize(22);
    doc.setTextColor(41, 128, 185); // Blue color
    doc.text(portfolio.name, 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Fecha de reporte: ${currentDate}`, 14, 28);
    doc.text(`Generado por BolsaIA`, 14, 33);

    // -- Summary Stats --
    let totalInvested = 0;
    let totalCurrent = 0;
    let totalDividends = 0;

    portfolio.holdings.forEach(h => {
        const invested = (h.shares * h.price) + (h.fees || 0);
        totalInvested += invested;

        const currentPrice = currentPrices[h.symbol]?.price || h.price;
        const currentVal = h.shares * currentPrice;
        totalCurrent += currentVal;

        totalDividends += calculateAccumulatedDividends(h);
    });

    const totalGain = totalCurrent - totalInvested; // Plusvalía (Capital Gain)
    const totalReturn = totalGain + totalDividends; // Retorno Total
    const totalReturnPercent = totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0;

    doc.setFillColor(245, 247, 250);
    doc.rect(14, 40, 182, 35, 'F');

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text("Resumen Ejecutivo", 20, 50);

    // Stats Grid
    const startY = 60;

    // 1. Inv Total
    doc.setFontSize(10); doc.setTextColor(100);
    doc.text("Inversión Total:", 20, startY);
    doc.setFontSize(11); doc.setTextColor(0);
    doc.text(`€${totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 20, startY + 6);

    // 2. Valor Actual
    doc.setFontSize(10); doc.setTextColor(100);
    doc.text("Valor Actual:", 60, startY);
    doc.setFontSize(12); doc.setTextColor(41, 128, 185); // Blue
    doc.setFont("helvetica", "bold");
    doc.text(`€${totalCurrent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 60, startY + 6);
    doc.setFont("helvetica", "normal");

    // 3. Plusvalía
    doc.setFontSize(10); doc.setTextColor(100);
    doc.text("Plusvalía:", 100, startY);
    doc.setFontSize(11);
    if (totalGain >= 0) doc.setTextColor(39, 174, 96); else doc.setTextColor(192, 57, 43);
    doc.text(`${totalGain >= 0 ? '+' : ''}€${totalGain.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 100, startY + 6);

    // 4. Dividendos
    doc.setFontSize(10); doc.setTextColor(100);
    doc.text("Dividendos:", 135, startY);
    doc.setFontSize(11); doc.setTextColor(243, 156, 18); // Orange/Yellow
    doc.text(`+€${totalDividends.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 135, startY + 6);

    // 5. Retorno Total
    doc.setFontSize(10); doc.setTextColor(100);
    doc.text("Retorno Total:", 170, startY);
    doc.setFontSize(12); doc.setFont("helvetica", "bold");
    if (totalReturn >= 0) doc.setTextColor(142, 68, 173); else doc.setTextColor(192, 57, 43); // Purple or Red
    doc.text(`${totalReturn >= 0 ? '+' : ''}€${totalReturn.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, 170, startY + 6);

    doc.setFont("helvetica", "normal"); // Reset

    // -- Table --
    // New Columns: Div. (€), Plusvalía, Retorno Total
    const tableColumn = ["Símbolo", "Acciones", "Precio C.", "Precio Act.", "Valor", "Div. (€)", "Plusvalía", "Retorno Total"];
    const tableRows = [];

    portfolio.holdings.forEach(h => {
        const currentPrice = currentPrices[h.symbol]?.price || h.price;
        const currentVal = h.shares * currentPrice;
        const invested = (h.shares * h.price) + (h.fees || 0);

        const gain = currentVal - invested; // Plusvalía
        const divAmount = calculateAccumulatedDividends(h);

        const totalRet = gain + divAmount;
        const totalRetPercent = invested > 0 ? (totalRet / invested) * 100 : 0;

        const gainPercent = invested > 0 ? (gain / invested) * 100 : 0;

        const rowData = [
            h.symbol,
            h.shares,
            `€${h.price.toFixed(2)}`,
            `€${currentPrice.toFixed(2)}`,
            `€${currentVal.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
            `€${divAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, // Column 5: Divs
            `${gain >= 0 ? '+' : ''}${gain.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, // Column 6: Plusvalía
            `${totalRet >= 0 ? '+' : ''}${totalRet.toLocaleString(undefined, { minimumFractionDigits: 2 })} (${totalRetPercent.toFixed(2)}%)` // Column 7: Total
        ];
        tableRows.push(rowData);
    });

    // Use autoTable directly instead of doc.autoTable
    autoTable(doc, {
        startY: 85,
        head: [tableColumn],
        body: tableRows,
        theme: 'grid',
        headStyles: { fillColor: [59, 130, 246] }, // Blue-500
        styles: { fontSize: 9, cellPadding: 2, halign: 'center' },
        columnStyles: {
            0: { fontStyle: 'bold', halign: 'left' },
            4: { fontStyle: 'bold', halign: 'right' }, // Valor
            5: { textColor: [243, 156, 18], halign: 'right' }, // Divs Yellow
            6: { halign: 'right' }, // Plusvalia
            7: { halign: 'right', fontStyle: 'bold' }  // Retorno
        },
        didParseCell: function (data) {
            if (data.section === 'body') {
                // Plusvalía Color (Col 6)
                if (data.column.index === 6) {
                    const text = data.cell.raw;
                    if (text.startsWith('+')) data.cell.styles.textColor = [39, 174, 96];
                    else data.cell.styles.textColor = [192, 57, 43];
                }
                // Total Return Color (Col 7)
                if (data.column.index === 7) {
                    const text = data.cell.raw;
                    if (text.startsWith('+')) data.cell.styles.textColor = [142, 68, 173]; // Purple
                    else data.cell.styles.textColor = [192, 57, 43];
                }
            }
        }
    });

    // -- Diversification Section --
    const finalY = doc.lastAutoTable.finalY + 15;

    doc.setFontSize(14);
    doc.setTextColor(41, 128, 185);
    doc.text("Planificación de Activos (Diversificación)", 14, finalY);

    // Aggregate by symbol for diversification
    const allocation = {};
    let totalPortfolioValue = 0;

    portfolio.holdings.forEach(h => {
        const currentPrice = currentPrices[h.symbol]?.price || h.price;
        const val = h.shares * currentPrice;
        allocation[h.symbol] = (allocation[h.symbol] || 0) + val;
        totalPortfolioValue += val;
    });

    const divColumns = ["Activo", "Valor Total (€)", "Peso (%)"];
    const divRows = Object.entries(allocation)
        .sort(([, a], [, b]) => b - a) // Sort by value desc
        .map(([symbol, value]) => {
            const percent = totalPortfolioValue > 0 ? (value / totalPortfolioValue) * 100 : 0;
            return [
                symbol,
                `€${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                `${percent.toFixed(2)}%`
            ];
        });

    autoTable(doc, {
        startY: finalY + 5,
        head: [divColumns],
        body: divRows,
        theme: 'striped',
        headStyles: { fillColor: [52, 73, 94] }, // Darker blue/grey
        styles: { fontSize: 10, cellPadding: 3 },
        columnStyles: {
            0: { fontStyle: 'bold' },
            1: { halign: 'right' },
            2: { halign: 'right', fontStyle: 'bold' }
        }
    });

    // Save
    doc.save(`Portfolio_${portfolio.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const generateGlobalPortfolioPDF = (portfolios, currentPrices, dividendsData = {}) => {
    console.log("Generating Global PDF Report");
    const doc = new jsPDF();
    const currentDate = new Date().toLocaleDateString();

    const calculateAccumulatedDividends = (holding) => {
        if (!dividendsData[holding.symbol] || !holding.date) return 0;
        const purchaseDate = new Date(holding.date);
        const holdingDivs = dividendsData[holding.symbol].filter(d => new Date(d.date) >= purchaseDate);
        const totalPerShare = holdingDivs.reduce((sum, d) => sum + d.amount, 0);
        return totalPerShare * holding.shares;
    };

    // -- COLORS --
    const COLORS = {
        primary: [41, 128, 185], // Blue
        secondary: [52, 73, 94], // Dark Grey/Blue
        accent: [39, 174, 96],   // Green
        danger: [192, 57, 43],   // Red
        lightBg: [240, 242, 245], // Light Grey
        white: [255, 255, 255]
    };

    // 1. FRONT PAGE / GLOBAL SUMMARY
    doc.setFontSize(26);
    doc.setTextColor(...COLORS.primary);
    doc.setFont("helvetica", "bold");
    doc.text("Informe Global de Portafolios", 105, 30, { align: 'center' });

    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.setFont("helvetica", "normal");
    doc.text(`Generado el: ${currentDate}`, 105, 38, { align: 'center' });
    doc.text("BolsaIA - Plataforma de Gestión", 105, 44, { align: 'center' });

    // Global Stats Setup
    let globalInvested = 0;
    let globalCurrent = 0;
    let globalDividends = 0;

    portfolios.forEach(p => {
        p.holdings.forEach(h => {
            const currentPrice = currentPrices[h.symbol]?.price || h.price;
            const currentVal = h.shares * currentPrice;
            const invested = (h.shares * h.price) + (h.fees || 0);

            globalInvested += invested;
            globalCurrent += currentVal;

            globalDividends += calculateAccumulatedDividends(h);
        });
    });

    const globalGain = globalCurrent - globalInvested; // Plusvalía Global
    const globalTotalReturn = globalGain + globalDividends; // Retorno Total Global
    // Percentages could be calculated if needed, but absolute values are clearer for summary

    // Executive Summary Box
    doc.setDrawColor(200);
    doc.setFillColor(...COLORS.lightBg);
    doc.rect(20, 60, 170, 55, 'F'); // Taller box

    doc.setFontSize(16);
    doc.setTextColor(...COLORS.secondary);
    doc.setFont("helvetica", "bold");
    doc.text("Resumen Ejecutivo Total", 105, 75, { align: 'center' });

    const startYStats = 90;

    // Row 1: Invested & Current
    doc.setFontSize(11); doc.setTextColor(100); doc.setFont("helvetica", "normal");
    doc.text("Inversión Total", 40, startYStats);
    doc.setFontSize(14); doc.setTextColor(0); doc.setFont("helvetica", "bold");
    doc.text(`€${globalInvested.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, 40, startYStats + 7);

    doc.setFontSize(11); doc.setTextColor(100); doc.setFont("helvetica", "normal");
    doc.text("Valor Actual", 170, startYStats, { align: 'right' });
    doc.setFontSize(16); doc.setTextColor(...COLORS.primary); doc.setFont("helvetica", "bold");
    doc.text(`€${globalCurrent.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, 170, startYStats + 7, { align: 'right' });

    // Row 2: Breakdown
    const row2Y = startYStats + 18;

    // Plusvalía
    doc.setFontSize(10); doc.setTextColor(100); doc.setFont("helvetica", "normal");
    doc.text("Plusvalía", 40, row2Y);
    doc.setFontSize(12); doc.setFont("helvetica", "bold");
    if (globalGain >= 0) doc.setTextColor(...COLORS.accent); else doc.setTextColor(...COLORS.danger);
    doc.text(`${globalGain >= 0 ? '+' : ''}€${globalGain.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, 40, row2Y + 6);

    // Dividendos
    doc.setFontSize(10); doc.setTextColor(100); doc.setFont("helvetica", "normal");
    doc.text("Dividendos", 105, row2Y, { align: 'center' });
    doc.setFontSize(12); doc.setTextColor(243, 156, 18); // Orange
    doc.setFont("helvetica", "bold");
    doc.text(`+€${globalDividends.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, 105, row2Y + 6, { align: 'center' });

    // Retorno Total
    doc.setFontSize(10); doc.setTextColor(100); doc.setFont("helvetica", "normal");
    doc.text("Retorno Total", 170, row2Y, { align: 'right' });
    doc.setFontSize(14); doc.setFont("helvetica", "bold");
    if (globalTotalReturn >= 0) doc.setTextColor(142, 68, 173); else doc.setTextColor(...COLORS.danger);
    doc.text(`${globalTotalReturn >= 0 ? '+' : ''}€${globalTotalReturn.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, 170, row2Y + 6, { align: 'right' });


    // Fixed palette
    const PORTFOLIO_COLORS = [
        [235, 245, 251], [233, 247, 239], [254, 249, 231], [253, 237, 236],
        [244, 236, 247], [234, 250, 241], [253, 242, 233], [245, 238, 248]
    ];

    // Build Combined Holdings List
    const textTitle = "Detalle Global de Activos por Portafolio";
    doc.setFontSize(14);
    doc.setTextColor(...COLORS.primary);
    doc.setFont("helvetica", "bold");
    doc.text(textTitle, 14, 130);

    const allHoldingsRows = [];
    portfolios.forEach((portfolio, pIndex) => {
        const pColor = PORTFOLIO_COLORS[pIndex % PORTFOLIO_COLORS.length];

        portfolio.holdings.forEach(h => {
            const currentPrice = currentPrices[h.symbol]?.price || h.price;
            const currentVal = h.shares * currentPrice;
            const invested = (h.shares * h.price) + (h.fees || 0);

            const gain = currentVal - invested;
            const divAmount = calculateAccumulatedDividends(h);
            const totalRet = gain + divAmount;
            const totalRetPercent = invested > 0 ? (totalRet / invested) * 100 : 0;

            allHoldingsRows.push({
                raw: [
                    portfolio.name,
                    h.symbol,
                    h.shares,
                    `€${h.price.toFixed(2)}`,
                    `€${currentPrice.toFixed(2)}`,
                    `€${currentVal.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
                    `€${divAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, // Div
                    `${gain >= 0 ? '+' : ''}${gain.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, // Plusvalia
                    `${totalRet >= 0 ? '+' : ''}${totalRet.toLocaleString(undefined, { maximumFractionDigits: 0 })}` // Total Ret
                ],
                portfolioIndex: pIndex,
                backgroundColor: pColor
            });
        });
    });

    const tableBody = allHoldingsRows.map(row => row.raw);

    autoTable(doc, {
        startY: 135,
        head: [["Portafolio", "Símbolo", "Acciones", "Precio C.", "Precio Act.", "Valor", "Div. (€)", "Plusvalía", "Retorno Total"]],
        body: tableBody,
        theme: 'grid',
        headStyles: { fillColor: COLORS.secondary, textColor: COLORS.white, fontSize: 8 },
        styles: { fontSize: 8, cellPadding: 2, overflow: 'linebreak', halign: 'center' },
        columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 30, halign: 'left' },
            1: { fontStyle: 'bold', halign: 'left' },
            5: { fontStyle: 'bold', halign: 'right' }, // Valor
            6: { textColor: [243, 156, 18], halign: 'right' }, // Div
            7: { halign: 'right' }, // Plusvalia
            8: { halign: 'right', fontStyle: 'bold' } // Total
        },
        didParseCell: function (data) {
            if (data.section === 'body') {
                const rowIndex = data.row.index;
                const rowData = allHoldingsRows[rowIndex];

                if (rowData) data.cell.styles.fillColor = rowData.backgroundColor;

                // Plusvalía Color (Col 7)
                if (data.column.index === 7) {
                    const text = data.cell.raw;
                    if (text.startsWith('+')) data.cell.styles.textColor = COLORS.accent;
                    else data.cell.styles.textColor = COLORS.danger;
                }
                // Total Return Color (Col 8)
                if (data.column.index === 8) {
                    const text = data.cell.raw;
                    if (text.startsWith('+')) data.cell.styles.textColor = [142, 68, 173];
                    else data.cell.styles.textColor = COLORS.danger;
                }
            }
        },
        margin: { top: 135 }
    });

    // 2. INDIVIDUAL PORTFOLIOS SECTION
    portfolios.forEach((portfolio, index) => {
        doc.addPage();

        // Header
        doc.setFillColor(...COLORS.primary);
        doc.rect(0, 0, 210, 30, 'F');
        doc.setFontSize(20);
        doc.setTextColor(...COLORS.white);
        doc.setFont("helvetica", "bold");
        doc.text(portfolio.name, 14, 20);
        doc.setFontSize(10);
        doc.text(`Portafolio #${index + 1}`, 180, 20, { align: 'right' });

        // Portfolio Stats
        let pInvested = 0;
        let pCurrent = 0;
        let pDividends = 0;

        portfolio.holdings.forEach(h => {
            const price = currentPrices[h.symbol]?.price || h.price;
            pInvested += (h.shares * h.price) + (h.fees || 0);
            pCurrent += h.shares * price;
            pDividends += calculateAccumulatedDividends(h);
        });
        const pGain = pCurrent - pInvested; // Cap Gain
        const pTotalReturn = pGain + pDividends;

        doc.setTextColor(0);

        // Summary Box
        doc.setFillColor(...COLORS.lightBg);
        doc.roundedRect(14, 40, 182, 30, 3, 3, 'F'); // Taller

        // Valor Actual
        doc.setFontSize(10); doc.setTextColor(100); doc.setFont("helvetica", "normal");
        doc.text("Valor Actual", 25, 50);
        doc.setFontSize(12); doc.setTextColor(0); doc.setFont("helvetica", "bold");
        doc.text(`€${pCurrent.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 25, 58);

        // Retorno Total Breakdown
        doc.setFontSize(10); doc.setTextColor(100); doc.setFont("helvetica", "normal");
        doc.text("Retorno Total (con Div.)", 100, 50);
        doc.setFontSize(12); doc.setFont("helvetica", "bold");
        if (pTotalReturn >= 0) doc.setTextColor(142, 68, 173); else doc.setTextColor(...COLORS.danger);
        doc.text(`${pTotalReturn >= 0 ? '+' : ''}€${pTotalReturn.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 100, 58);

        // Holdings Table
        doc.setFontSize(14);
        doc.setTextColor(...COLORS.secondary);
        doc.text("Desglose de Activos", 14, 85);

        const tableRows = portfolio.holdings.map(h => {
            const currentPrice = currentPrices[h.symbol]?.price || h.price;
            const currentVal = h.shares * currentPrice;
            const invested = (h.shares * h.price) + (h.fees || 0);

            const gain = currentVal - invested;
            const divAmount = calculateAccumulatedDividends(h);
            const totalRet = gain + divAmount;
            const totalRetPercent = invested > 0 ? (totalRet / invested) * 100 : 0;

            return [
                h.symbol,
                h.shares,
                `€${h.price.toFixed(2)}`,
                `€${currentPrice.toFixed(2)}`,
                `€${currentVal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
                `€${divAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
                `${gain >= 0 ? '+' : ''}${gain.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
                `${totalRet >= 0 ? '+' : ''}${totalRet.toLocaleString(undefined, { minimumFractionDigits: 0 })} (${totalRetPercent.toFixed(2)}%)`
            ];
        });

        autoTable(doc, {
            startY: 90,
            head: [["Símbolo", "Acciones", "Precio C.", "Precio Act.", "Valor", "Div. (€)", "Plusvalía", "Retorno Total"]],
            body: tableRows,
            theme: 'grid',
            headStyles: { fillColor: COLORS.primary, textColor: COLORS.white },
            styles: { fontSize: 9, cellPadding: 3, halign: 'center' },
            alternateRowStyles: { fillColor: COLORS.lightBg },
            columnStyles: {
                0: { fontStyle: 'bold', halign: 'left' },
                4: { fontStyle: 'bold', halign: 'right' },
                5: { textColor: [243, 156, 18], halign: 'right' },
                6: { halign: 'right' },
                7: { halign: 'right', fontStyle: 'bold' }
            },
            didParseCell: function (data) {
                if (data.section === 'body') {
                    // Plusvalía Color (Col 6)
                    if (data.column.index === 6) {
                        const text = data.cell.raw;
                        if (text.startsWith('+')) data.cell.styles.textColor = COLORS.accent;
                        else data.cell.styles.textColor = COLORS.danger;
                    }
                    // Total Return Color (Col 7)
                    if (data.column.index === 7) {
                        const text = data.cell.raw;
                        if (text.startsWith('+')) data.cell.styles.textColor = [142, 68, 173];
                        else data.cell.styles.textColor = COLORS.danger;
                    }
                }
            }
        });
    });

    // Save Global Report
    doc.save(`Global_Report_BolsaIA_${new Date().toISOString().split('T')[0]}.pdf`);
};
