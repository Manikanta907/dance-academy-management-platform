import PDFDocument from 'pdfkit';

export function generatePaymentReceiptPDF(payment, res) {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=Receipt-${payment.receiptNumber || payment.id}.pdf`);

  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, doc.page.width, 100).fill('#0F172A');
  doc.fillColor('#FFFFFF').fontSize(20).font('Helvetica-Bold').text('DANCE ACADEMY OF EXCELLENCE', 50, 32);
  doc.fontSize(10).font('Helvetica').text('Official Fee Payment Receipt & Acknowledgment', 50, 60);

  doc.moveDown(4);
  doc.fillColor('#0F172A');

  // Receipt Meta Grid
  const startY = 130;
  doc.fontSize(10).font('Helvetica-Bold').text('Receipt Number:', 50, startY);
  doc.font('Helvetica').text(payment.receiptNumber || `REC-${payment.id.slice(0, 8).toUpperCase()}`, 160, startY);

  doc.font('Helvetica-Bold').text('Date of Payment:', 320, startY);
  doc.font('Helvetica').text(new Date(payment.paidAt || payment.createdAt).toLocaleDateString(), 420, startY);

  doc.font('Helvetica-Bold').text('Student Name:', 50, startY + 25);
  doc.font('Helvetica').text(payment.student?.fullName || 'Enrolled Student', 160, startY + 25);

  doc.font('Helvetica-Bold').text('Student ID:', 320, startY + 25);
  doc.font('Helvetica').text(payment.student?.studentId || 'STU-001', 420, startY + 25);

  doc.font('Helvetica-Bold').text('Course/Purpose:', 50, startY + 50);
  doc.font('Helvetica').text(payment.course?.title || payment.course?.name || 'Academy Tuition / Masterclass', 160, startY + 50);

  doc.font('Helvetica-Bold').text('Payment Method:', 320, startY + 50);
  doc.font('Helvetica').text(payment.paymentMethod || 'UPI / QR Scan', 420, startY + 50);

  doc.font('Helvetica-Bold').text('Payment Status:', 50, startY + 75);
  doc.font('Helvetica').text(payment.status || 'PAID', 160, startY + 75);

  if (payment.transactionRef || payment.transactionId) {
    doc.font('Helvetica-Bold').text('Reference ID:', 320, startY + 75);
    doc.font('Helvetica').text(payment.transactionRef || payment.transactionId, 420, startY + 75);
  }

  // Divider
  doc.moveTo(50, startY + 110).lineTo(550, startY + 110).strokeColor('#E2E8F0').stroke();

  // Financial Breakdown Box
  const boxY = startY + 130;
  doc.rect(50, boxY, 500, 110).fillAndStroke('#F8FAFC', '#CBD5E1');

  doc.fillColor('#334155').fontSize(11).font('Helvetica');
  doc.text('Subtotal Amount:', 70, boxY + 20);
  doc.text(`$${Number(payment.amount || 0).toFixed(2)}`, 440, boxY + 20, { align: 'right', width: 90 });

  doc.text('Applied Discount:', 70, boxY + 45);
  doc.text(`-$${Number(payment.discount || 0).toFixed(2)}`, 440, boxY + 45, { align: 'right', width: 90 });

  doc.font('Helvetica-Bold').fillColor('#0F172A').fontSize(14);
  doc.text('Total Net Paid:', 70, boxY + 75);
  doc.text(`$${Number(payment.netAmount || payment.amount || 0).toFixed(2)}`, 440, boxY + 75, { align: 'right', width: 90 });

  // Footer notes
  doc.moveDown(8);
  doc.fontSize(9).font('Helvetica-Oblique').fillColor('#64748B');
  doc.text('This is an authentic computer-generated receipt with verification ID.', 50, 500, { align: 'center', width: 500 });
  doc.text('Dance Academy Management Platform • Certified Performing Arts Institution', 50, 515, { align: 'center', width: 500 });

  doc.end();
}

export function generateCertificatePDF(certificate, res) {
  const doc = new PDFDocument({
    layout: 'landscape',
    size: 'A4',
    margin: 40,
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=Certificate-${certificate.certificateNumber || certificate.id}.pdf`);

  doc.pipe(res);

  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;

  // Background Fill & Border Frames
  doc.rect(0, 0, pageWidth, pageHeight).fill('#FAFAF9');
  doc.rect(20, 20, pageWidth - 40, pageHeight - 40).lineWidth(3).stroke('#0F172A');
  doc.rect(26, 26, pageWidth - 52, pageHeight - 52).lineWidth(1).stroke('#D97706');

  // Top Academy Brand
  doc.font('Helvetica-Bold').fontSize(16).fillColor('#D97706')
    .text('DANCE ACADEMY OF EXCELLENCE', 0, 75, { align: 'center' });

  doc.font('Helvetica').fontSize(9).fillColor('#64748B')
    .text('AFFILIATED BOARD OF PERFORMING ARTS & REPERTOIRE', 0, 98, { align: 'center' });

  // Main Heading
  doc.font('Helvetica-Bold').fontSize(26).fillColor('#0F172A')
    .text('CERTIFICATE OF MASTERY', 0, 130, { align: 'center' });

  // Subtitle
  doc.font('Helvetica').fontSize(11).fillColor('#475569')
    .text('THIS ACCREDITED CERTIFICATE IS PROUDLY PRESENTED TO', 0, 175, { align: 'center' });

  // Student Name
  const studentName = certificate.student?.fullName || 'Honored Graduate';
  doc.font('Helvetica-Bold').fontSize(28).fillColor('#1E3A8A')
    .text(studentName.toUpperCase(), 0, 205, { align: 'center' });

  // Divider Line below Name
  const lineStartX = (pageWidth - 360) / 2;
  doc.moveTo(lineStartX, 245).lineTo(lineStartX + 360, 245).lineWidth(1.5).stroke('#D97706');

  // Description
  const courseTitle = certificate.course?.title || certificate.course?.name || 'Professional Performing Arts Curriculum';
  doc.font('Helvetica').fontSize(11).fillColor('#334155')
    .text('for demonstrating exemplary technical discipline, rhythm, stage expression,', 0, 265, { align: 'center' });
  doc.text('and successfully fulfilling all curriculum requirements in', 0, 282, { align: 'center' });

  // Course Name
  doc.font('Helvetica-Bold').fontSize(18).fillColor('#0F172A')
    .text(courseTitle, 0, 310, { align: 'center' });

  // Issue Details
  const issueDateStr = new Date(certificate.issueDate || certificate.createdAt || Date.now()).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const certNumber = certificate.certificateNumber || `CERT-${certificate.id.slice(0, 8).toUpperCase()}`;

  // Footer Metadata
  const footY = pageHeight - 120;

  // Left Signature
  doc.moveTo(80, footY).lineTo(240, footY).lineWidth(1).stroke('#94A3B8');
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#0F172A').text('Elena Rodriguez', 80, footY + 8, { width: 160, align: 'center' });
  doc.font('Helvetica').fontSize(8).fillColor('#64748B').text('Artistic Director & Choreographer', 80, footY + 22, { width: 160, align: 'center' });

  // Center Seal / Accreditation
  doc.circle(pageWidth / 2, footY - 5, 26).lineWidth(2).stroke('#D97706');
  doc.font('Helvetica-Bold').fontSize(8).fillColor('#D97706').text('OFFICIAL', (pageWidth / 2) - 30, footY - 14, { width: 60, align: 'center' });
  doc.text('ACCREDITED', (pageWidth / 2) - 30, footY - 4, { width: 60, align: 'center' });

  // Right Signature
  doc.moveTo(pageWidth - 240, footY).lineTo(pageWidth - 80, footY).lineWidth(1).stroke('#94A3B8');
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#0F172A').text('Academy Registrar', pageWidth - 240, footY + 8, { width: 160, align: 'center' });
  doc.font('Helvetica').fontSize(8).fillColor('#64748B').text('Board of Certification', pageWidth - 240, footY + 22, { width: 160, align: 'center' });

  // Bottom Line Meta
  doc.font('Helvetica').fontSize(8).fillColor('#94A3B8')
    .text(`Certificate No: ${certNumber}  •  Issued Date: ${issueDateStr}  •  Verified Academy Record`, 0, pageHeight - 50, { align: 'center' });

  doc.end();
}
