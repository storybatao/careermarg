import PDFDocument from 'pdfkit';
import Payment from '../models/Payment.js';
import Employer from '../models/Employer.js';

export const generateInvoicePdfStream = async (paymentId, res) => {
    const payment = await Payment.findOne({ razorpay_payment_id: paymentId });
    if (!payment) {
        throw new Error('Payment not found.');
    }

    const employer = await Employer.findById(payment.employerId);
    if (!employer) {
        throw new Error('Employer associated with payment not found.');
    }

    const doc = new PDFDocument({ size: 'A4', margin: 40 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${payment.razorpay_payment_id}.pdf`);

    doc.pipe(res);

    // --- Helper Functions for PDF Generation ---
    const generateHr = (y) => doc.strokeColor("#aaaaaa").lineWidth(1).moveTo(40, y).lineTo(555, y).stroke();
    const formatAmount = (amount) => `₹${(amount / 100).toLocaleString('en-IN')}`;

    // --- PDF Content ---
    // Header
    doc.fillColor('#444444').fontSize(20).font('Helvetica-Bold').text('INVOICE', 40, 50);
    doc.fontSize(10).font('Helvetica').text('CareerMarg', 200, 50, { align: 'right' });
    doc.text('Kanpur, Uttar Pradesh', 200, 65, { align: 'right' });
    doc.text('India', 200, 80, { align: 'right' });
    generateHr(105);

    // Invoice Details
    const customerInfoTop = 120;
    doc.fontSize(10);
    doc.font('Helvetica-Bold').text('Billed To:', 40, customerInfoTop);
    doc.font('Helvetica').text(employer.companyName, 40, customerInfoTop + 15);
    doc.text(employer.email, 40, customerInfoTop + 30);
    
    doc.font('Helvetica-Bold').text('Invoice Number:', 300, customerInfoTop);
    doc.font('Helvetica').text(payment.razorpay_payment_id, 400, customerInfoTop);
    doc.font('Helvetica-Bold').text('Date of Issue:', 300, customerInfoTop + 15);
    doc.font('Helvetica').text(new Date(payment.createdAt).toLocaleDateString('en-GB'), 400, customerInfoTop + 15);
    doc.font('Helvetica-Bold').text('Payment Status:', 300, customerInfoTop + 30);
    doc.fillColor('green').font('Helvetica-Bold').text('PAID', 400, customerInfoTop + 30);
    doc.fillColor('#444444');
    generateHr(185);

    // Invoice Table
    const invoiceTableTop = 200;
    doc.font('Helvetica-Bold');
    doc.text('Description', 40, invoiceTableTop);
    doc.text('Unit Price', 280, invoiceTableTop, { width: 90, align: 'right' });
    doc.text('Quantity', 370, invoiceTableTop, { width: 90, align: 'right' });
    doc.text('Amount', 460, invoiceTableTop, { width: 90, align: 'right' });
    doc.font('Helvetica');
    
    const itemY = invoiceTableTop + 25;
    doc.text('CareerMarg Premium Plan - Monthly Subscription', 40, itemY);
    doc.text(formatAmount(payment.amount), 280, itemY, { width: 90, align: 'right' });
    doc.text('1', 370, itemY, { width: 90, align: 'right' });
    doc.text(formatAmount(payment.amount), 460, itemY, { width: 90, align: 'right' });
    generateHr(itemY + 20);

    // Totals Section
    const subtotalY = itemY + 35;
    doc.font('Helvetica-Bold').text('Subtotal:', 370, subtotalY);
    doc.font('Helvetica').text(formatAmount(payment.amount), 460, subtotalY, { width: 90, align: 'right' });
    
    const taxY = subtotalY + 20;
    doc.font('Helvetica-Bold').text('Tax (0%):', 370, taxY);
    doc.font('Helvetica').text('₹0.00', 460, taxY, { width: 90, align: 'right' });
    
    generateHr(taxY + 20);
    
    const totalY = taxY + 30;
    doc.font('Helvetica-Bold').fontSize(12).text('Total Paid:', 370, totalY);
    doc.text(formatAmount(payment.amount), 460, totalY, { width: 90, align: 'right' });
    doc.fontSize(10);
    
    // Footer
    doc.font('Helvetica-Oblique').text('Thank you for your business. All payments are final and non-refundable.', 40, 750, { align: 'center', width: 515 });

    doc.end();
};