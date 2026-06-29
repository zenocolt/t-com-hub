/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Question } from '../types';

export const PRELOADED_QUESTIONS: Question[] = [
  // CATEGORY: hardware
  {
    id: 'hw-1',
    category: 'hardware',
    categoryLabel: 'ฮาร์ดแวร์และสถาปัตยกรรม',
    questionText: 'วงรอบการทำงานของซีพียู (CPU Instruction Cycle) ประกอบด้วยขั้นตอนใดบ้าง และเรียงลำดับอย่างไรจึงจะถูกต้องที่สุด',
    options: [
      'Fetch -> Decode -> Execute -> Store',
      'Decode -> Fetch -> Execute -> Store',
      'Fetch -> Execute -> Decode -> Store',
      'Decode -> Execute -> Fetch -> Store'
    ],
    correctIndex: 0,
    explanation: 'วงรอบคำสั่งการทำงานพื้นฐานของซีพียู (Instruction Cycle) ประกอบด้วย 4 ขั้นตอนเรียงตามลำดับคือ: 1. Fetch (การดึงรหัสคำสั่งจากหน่วยความจำหลัก) 2. Decode (การถอดรหัสคำสั่งโดยหน่วยควบคุม) 3. Execute (การปฏิบัติตามคำสั่งโดยหน่วยคำนวณและตรรกะ) และ 4. Store (การบันทึกผลลัพธ์ลงในหน่วยความจำหรือรีจิสเตอร์)'
  },
  {
    id: 'hw-2',
    category: 'hardware',
    categoryLabel: 'ฮาร์ดแวร์และสถาปัตยกรรม',
    questionText: 'หน่วยความจำประเภทใดที่ทำหน้าที่เป็นสะพานเชื่อมระหว่าง CPU และหน่วยความจำหลัก (RAM) เพื่อลดคอขวดเนื่องจากความเร็วที่ต่างกันมาก',
    options: [
      'Virtual Memory',
      'Register',
      'Cache Memory',
      'ROM'
    ],
    correctIndex: 2,
    explanation: 'หน่วยความจำแคช (Cache Memory) มีความเร็วในการเข้าถึงข้อมูลสูงมาก ทำหน้าที่เก็บข้อมูลที่ CPU เรียกใช้งานบ่อยๆ เพื่อให้ CPU ดึงข้อมูลไปประมวลผลได้รวดเร็วยิ่งขึ้น ช่วยลดช่องว่างความเร็วระหว่าง CPU (เร็วมาก) และ RAM (ช้ากว่า CPU)'
  },
  {
    id: 'hw-3',
    category: 'hardware',
    categoryLabel: 'ฮาร์ดแวร์และสถาปัตยกรรม',
    questionText: 'หากระบบคอมพิวเตอร์ในห้องปฏิบัติการต้องการจัดทำระบบเก็บข้อมูลแบบ RAID ที่เน้นความจุสูงและความทนทานต่อความเสียหาย (Fault Tolerance) โดยสามารถทนการชำรุดของฮาร์ดดิสก์ได้พร้อมกันสูงสุด 1 ลูก และต้องการความเร็วในการอ่านที่ดี ควรใช้เทคโนโลยี RAID ระดับใดที่ประหยัดและคุ้มค่าที่สุด',
    options: [
      'RAID 0',
      'RAID 1',
      'RAID 5',
      'RAID 10'
    ],
    correctIndex: 2,
    explanation: 'RAID 5 เป็นการทำแบบ Striping พร้อมทั้งเขียนการเก็บข้อมูลตรวจสอบความผิดพลาดแบบกระจาย (Distributed Parity) ไปยังทุกฮาร์ดดิสก์ในระบบ ต้องการฮาร์ดดิสก์อย่างน้อย 3 ลูก สามารถทนฮาร์ดดิสก์เสียหายได้ 1 ลูก และเขียนข้อมูลได้อย่างมีประสิทธิภาพ คุ้มค่าที่สุดเมื่อเทียบกับ RAID 1 (สิ้นเปลืองเนื้อที่ 50%) และ RAID 10'
  },
  {
    id: 'hw-4',
    category: 'hardware',
    categoryLabel: 'ฮาร์ดแวร์และสถาปัตยกรรม',
    questionText: 'ข้อใดบอกความแตกต่างระหว่างสถาปัตยกรรมซีพียูแบบ RISC และ CISC ได้ถูกต้องที่สุด',
    options: [
      'CISC เน้นชุดคำสั่งที่มีขนาดเล็กและสม่ำเสมอ ประมวลผลเสร็จใน 1 รอบสัญญาณนาฬิกา',
      'RISC เน้นชุดคำสั่งที่มีจำนวนมากและซับซ้อน ทำให้คอมไพเลอร์พัฒนาได้ง่ายกว่า',
      'RISC มีชุดคำสั่งที่เรียบง่าย ขนาดคงที่ ทำงานได้เร็วด้วยสถาปัตยกรรมท่อส่ง (Pipelining)',
      'ซีพียูตระกูล x86 ในปัจจุบันใช้โครงสร้างพื้นฐานภายในแบบ CISC แท้ 100%'
    ],
    correctIndex: 2,
    explanation: 'RISC (Reduced Instruction Set Computer) เน้นใช้ชุดคำสั่งขนาดเล็ก เรียบง่าย และมีความยาวคงที่ ทำให้สามารถประมวลผลคำสั่งสำเร็จได้เกือบทุกคำสั่งในหนึ่งรอบสัญญาณนาฬิกาผ่านระบบ Pipelining ส่วน CISC เน้นชุดคำสั่งที่ซับซ้อนและขนาดไม่คงที่'
  },
  {
    id: 'hw-5',
    category: 'hardware',
    categoryLabel: 'ฮาร์ดแวร์และสถาปัตยกรรม',
    questionText: 'ในระบบคอมพิวเตอร์ ฮาร์ดแวร์ส่วนใดที่ทำงานประสานกับระบบปฏิบัติการในการแปลง Logical Address ของโปรแกรมให้กลายเป็น Physical Address บน RAM จริง',
    options: [
      'ALU (Arithmetic Logic Unit)',
      'MMU (Memory Management Unit)',
      'DMA (Direct Memory Access)',
      'BIOS'
    ],
    correctIndex: 1,
    explanation: 'MMU (Memory Management Unit) เป็นวงจรฮาร์ดแวร์ที่ทำหน้าที่แปลง Logical Address (หรือ Virtual Address) ที่โปรแกรมมองเห็น ให้เป็น Physical Address ของหน่วยความจำหลักจริงในระบบ เพื่อสนับสนุนระบบ Virtual Memory'
  },

  // CATEGORY: network
  {
    id: 'net-1',
    category: 'network',
    categoryLabel: 'ระบบปฏิบัติการและระบบเครือข่าย',
    questionText: 'ในแบบจำลอง OSI Model เลเยอร์ใดที่รับผิดชอบเรื่องการแปลงรหัสข้อมูล (Data Encryption/Decryption) การบีบอัดข้อมูล (Compression) และการจัดรูปแบบข้อมูล',
    options: [
      'Session Layer',
      'Application Layer',
      'Presentation Layer',
      'Transport Layer'
    ],
    correctIndex: 2,
    explanation: 'Presentation Layer (เลเยอร์ที่ 6) รับผิดชอบเรื่องการนำเสนอข้อมูล รวมถึงการแปลงรหัส (Syntax/Encoding) การเข้าและถอดรหัสความลับ (Encryption/Decryption) และการบีบอัดข้อมูล (Data Compression) เพื่อให้มั่นใจว่าปลายทางสามารถเข้าใจรูปแบบข้อมูลได้'
  },
  {
    id: 'net-2',
    category: 'network',
    categoryLabel: 'ระบบปฏิบัติการและระบบเครือข่าย',
    questionText: 'หากท่านต้องการออกแบบเครือข่ายย่อย (Subnetting) ให้กับอาคารเรียนคอมพิวเตอร์ โดยต้องการ IP Address ใช้งานจริงสำหรับเครื่องคอมพิวเตอร์จำนวน 28 เครื่องในห้องปฏิบัติการ ท่านควรเลือกใช้ Subnet Mask ใดจึงจะจัดสรรได้คุ้มค่าที่สุดและประหยัด IP Address มากที่สุด',
    options: [
      '/28 (255.255.255.240)',
      '/27 (255.255.255.224)',
      '/26 (255.255.255.192)',
      '/29 (255.255.255.248)'
    ],
    correctIndex: 1,
    explanation: 'สูตรหาจำนวนโฮสต์ที่ใช้งานได้คือ 2^n - 2 (หัก Network ID และ Broadcast ID ออก) \n- สำหรับ /27 จะมีบิตโฮสต์เหลือ 5 บิต (32 - 27 = 5) จะได้ 2^5 - 2 = 30 IP ใช้งานได้ ซึ่งเพียงพอสำหรับ 28 เครื่องและประหยัดที่สุด ส่วน /28 จะได้เพียง 2^4 - 2 = 14 IP ซึ่งไม่เพียงพอ'
  },
  {
    id: 'net-3',
    category: 'network',
    categoryLabel: 'ระบบปฏิบัติการและระบบเครือข่าย',
    questionText: 'โปรโตคอลใดทำหน้าที่ในการค้นหาและจับคู่ระหว่างคู่ IP Address และ MAC Address (Physical Address) ในระบบเครือข่ายท้องถิ่น (LAN)',
    options: [
      'DHCP (Dynamic Host Configuration Protocol)',
      'ARP (Address Resolution Protocol)',
      'ICMP (Internet Control Message Protocol)',
      'DNS (Domain Name System)'
    ],
    correctIndex: 1,
    explanation: 'ARP (Address Resolution Protocol) เป็นโปรโตคอลที่ใช้จับคู่ระหว่าง Logical Address (IP Address) กับ Physical Address (MAC Address) บนเครือข่ายอีเทอร์เน็ต เพื่อให้แพ็กเก็ตส่งไปยังอินเตอร์เฟสฮาร์ดแวร์ที่ถูกต้อง'
  },
  {
    id: 'net-4',
    category: 'network',
    categoryLabel: 'ระบบปฏิบัติการและระบบเครือข่าย',
    questionText: 'ความแตกต่างหลักในการเชื่อมต่อระหว่างโปรโตคอล TCP และ UDP คือข้อใด',
    options: [
      'TCP เป็น Connectionless ส่วน UDP เป็น Connection-oriented',
      'TCP รับประกันการส่งข้อมูลถูกต้องและครบถ้วนตามลำดับ ส่วน UDP ส่งข้อมูลรวดเร็วแต่ไม่มีการตอบรับการรับข้อมูล',
      'UDP มีการทำ Three-Way Handshake เสมอก่อนส่งข้อมูลเพื่อป้องกันการสูญหาย',
      'TCP มักถูกนำไปใช้กับการสตรีมมิ่งวิดีโอแบบสด (Live Streaming) เนื่องจากทนต่อข้อมูลสูญหายได้ดี'
    ],
    correctIndex: 1,
    explanation: 'TCP (Transmission Control Protocol) เป็นแบบ Connection-oriented มีการสร้างการเชื่อมต่อ ตรวจสอบความถูกต้อง ส่งข้อมูลตามลำดับ และรับประกันการส่ง ส่วน UDP (User Datagram Protocol) เป็นแบบ Connectionless มุ่งเน้นความเร็วสูงสุดและไร้ Overhead เหมาะกับการสตรีมวิดีโอและเกมออนไลน์'
  },
  {
    id: 'net-5',
    category: 'network',
    categoryLabel: 'ระบบปฏิบัติการและระบบเครือข่าย',
    questionText: 'ในการรักษานโยบายความมั่นคงปลอดภัยบนเครือข่าย การป้องกันการโจมตีประเภท SQL Injection หรือ Cross-Site Scripting (XSS) ในเลเยอร์แอปพลิเคชันโดยเฉพาะ ควรใช้อุปกรณ์หรือเทคโนโลยีใด',
    options: [
      'Packet Filtering Firewall',
      'WAF (Web Application Firewall)',
      'IDS / IPS ทั่วไป',
      'NAT Router'
    ],
    correctIndex: 1,
    explanation: 'WAF (Web Application Firewall) ทำหน้าที่ตรวจสอบ ตรวจจับ และบล็อกทราฟฟิก HTTP/HTTPS ในระดับเลเยอร์ 7 (Application Layer) โดยมุ่งเป้าโจมตีเว็บแอปพลิเคชันโดยเฉพาะ เช่น SQL Injection, XSS, และ CSRF'
  },

  // CATEGORY: programming
  {
    id: 'prog-1',
    category: 'programming',
    categoryLabel: 'การเขียนโปรแกรมและพัฒนาซอฟต์แวร์',
    questionText: 'โครงสร้างข้อมูลประเภทใดที่ใช้หลักการทำงานแบบ LIFO (Last-In, First-Out) ซึ่งมักถูกใช้ในการจัดการขั้นตอนย้อนกลับ (Undo/Redo) หรือการเก็บสถานะฟังก์ชันย้อนรอย (Recursion)',
    options: [
      'Queue (คิว)',
      'Stack (สแต็ก)',
      'Linked List (ลิงก์ลิสต์)',
      'Binary Tree (ต้นไม้ไบนารี)'
    ],
    correctIndex: 1,
    explanation: 'Stack (สแต็ก) มีโครงสร้างข้อมูลแบบ "เข้าทีหลัง ออกก่อน" (LIFO) ข้อมูลที่พุช (Push) เข้าไปในสแต็กหลังสุดจะถูกป๊อป (Pop) ออกมาใช้งานเป็นตัวแรก เหมาะกับการเก็บสะสมขั้นตอนย้อนกลับในโปรแกรม'
  },
  {
    id: 'prog-2',
    category: 'programming',
    categoryLabel: 'การเขียนโปรแกรมและพัฒนาซอฟต์แวร์',
    questionText: 'ในขั้นตอนการพัฒนาซอฟต์แวร์แบบดั้งเดิม (Waterfall Model) ขั้นตอนการดำเนินงานใดที่ต้องสืบหาความต้องการของลูกค้าและวิเคราะห์ความเหมาะสมระบบเป็นอันดับแรก',
    options: [
      'System Design',
      'Implementation',
      'Requirement Analysis & Specification',
      'Testing & Integration'
    ],
    correctIndex: 2,
    explanation: 'Requirement Analysis & Specification (การเก็บรวบรวมและการวิเคราะห์ความต้องการ) เป็นระยะแรกที่สำคัญที่สุดของกระบวนการพัฒนาซอฟต์แวร์แบบ Waterfall เพื่อให้ทราบสิ่งที่ระบบต้องตอบสนอง ก่อนนำไปเขียนแบบพิมพ์เขียวในขั้นตอน System Design'
  },
  {
    id: 'prog-3',
    category: 'programming',
    categoryLabel: 'การเขียนโปรแกรมและพัฒนาซอฟต์แวร์',
    questionText: 'แนวคิดคุณลักษณะใดในการเขียนโปรแกรมเชิงวัตถุ (OOP) ที่ทำหน้าที่ในการซ่อนรายละเอียดโครงสร้างข้อมูลภายในและสถานะของวัตถุไว้ และอนุญาตให้เข้าถึงผ่านเมธอดสาธารณะ (Getters/Setters) เท่านั้น',
    options: [
      'Inheritance (การสืบทอด)',
      'Polymorphism (การพหุสัณฐาน)',
      'Encapsulation (การห่อหุ้ม)',
      'Abstraction (การคิดเชิงนามธรรม)'
    ],
    correctIndex: 2,
    explanation: 'Encapsulation (การห่อหุ้ม) เป็นคุณลักษณะสำคัญของ OOP ที่ใช้ในการจำกัดสิทธิ์การเข้าถึงข้อมูลของวัตถุโดยตรง เพื่อความปลอดภัยและลดความซับซ้อน โดยกำหนดแอตทริบิวต์เป็น private แล้วเปิดช่องทางเข้าถึงผ่านวิธีควบคุม เช่น getter และ setter'
  },
  {
    id: 'prog-4',
    category: 'programming',
    categoryLabel: 'การเขียนโปรแกรมและพัฒนาซอฟต์แวร์',
    questionText: 'ในการเขียนโปรแกรม ข้อใดอธิบายพฤติกรรมของการทำงานแบบ Asynchronous Programming ได้ถูกต้องที่สุด',
    options: [
      'การรันชุดคำสั่งทีละบรรทัดอย่างเป็นระเบียบ คำสั่งต่อไปต้องรอคำสั่งก่อนหน้าประมวลผลเสร็จ',
      'การอนุญาตให้ระบบเริ่มทำคำสั่งงานถัดไปได้ทันทีโดยไม่ต้องรอให้คำสั่งงานที่ใช้เวลานานก่อนหน้าเสร็จสมบูรณ์',
      'การแยกใช้ซีพียูหลายตัวในการคำนวณแอนิเมชันรูปภาพเพื่อให้ได้ผลลัพธ์พร้อมกัน',
      'การเขียนโค้ดที่ระบบจะไม่มีทางเกิดความผิดพลาดแบบรันไทม์ (Runtime Error)'
    ],
    correctIndex: 1,
    explanation: 'Asynchronous Programming คือการเขียนโปรแกรมที่ยอมให้งานอื่นๆ ดำเนินต่อไปได้แม้จะมีงานหนักบางอย่างยังดำเนินการค้างอยู่ (Non-blocking) เช่น การดึงข้อมูลจากอินเทอร์เน็ต เมื่อทำงานระยะยาวเสร็จแล้ว จะแจ้งผลลัพธ์ผ่าน Callback หรือ Promise'
  },
  {
    id: 'prog-5',
    category: 'programming',
    categoryLabel: 'การเขียนโปรแกรมและพัฒนาซอฟต์แวร์',
    questionText: 'อัลกอริทึมการค้นหาข้อมูลแบบใดที่ทำงานได้ดีที่สุดในอาเรย์ที่ผ่านการเรียงลำดับมาแล้ว (Sorted Array) โดยมีประสิทธิภาพความซับซ้อนของเวลา (Time Complexity) อยู่ที่ O(log n)',
    options: [
      'Linear Search (การค้นหาเชิงเส้น)',
      'Binary Search (การค้นหาแบบทวิภาค)',
      'Bubble Search (การค้นหาแบบฟอง)',
      'Hashing Search (การค้นหาแบบตารางแฮช)'
    ],
    correctIndex: 1,
    explanation: 'Binary Search (การค้นหาแบบทวิภาค) ใช้วิธีเปรียบเทียบข้อมูลตรงกึ่งกลาง แล้วแบ่งกลุ่มข้อมูลออกเป็นสองส่วนในแต่ละรอบ ทำให้ขอบเขตข้อมูลลดลงครึ่งหนึ่งทุกครั้ง จึงมีความเร็วระดับ O(log n) แต่มีเงื่อนไขสำคัญคือข้อมูลทั้งหมดต้องเรียงลำดับไว้แล้วล่วงหน้า'
  },

  // CATEGORY: database
  {
    id: 'db-1',
    category: 'database',
    categoryLabel: 'ฐานข้อมูลและการวิเคราะห์ระบบ',
    questionText: 'ความสัมพันธ์ในข้อใดจัดเป็นการออกแบบโครงสร้างความสัมพันธ์แบบกลุ่มต่อกลุ่ม (Many-to-Many Relationship) ในระบบฐานข้อมูลของสถาบันอาชีวศึกษา',
    options: [
      'นักเรียน 1 คน กับใบระเบียนผลการเรียน (Transcript) 1 ใบ',
      'ครูที่ปรึกษา 1 ท่าน กับชั้นเรียนที่ได้รับมอบหมายดูแล 1 ห้อง',
      'นักเรียนหลายคน ลงทะเบียนเรียนในรายวิชาต่างๆ หลายวิชา',
      'วิทยาลัยอาชีวศึกษา 1 แห่ง กับสาขาวิชาที่เปิดสอนหลายสาขา'
    ],
    correctIndex: 2,
    explanation: 'ความสัมพันธ์ระหว่างนักเรียนและรายวิชาเป็นแบบ Many-to-Many เพราะนักเรียนหนึ่งคนสามารถลงทะเบียนเรียนได้หลายวิชา และในขณะเดียวกันวิชาหนึ่งวิชาก็มีนักเรียนเข้ามาเรียนได้หลายคน ในทางปฏิบัติจะต้องแปลงเป็นตารางเชื่อมโยงกลาง (Junction/Association Table) เพื่อเก็บความสัมพันธ์นี้'
  },
  {
    id: 'db-2',
    category: 'database',
    categoryLabel: 'ฐานข้อมูลและการวิเคราะห์ระบบ',
    questionText: 'กระบวนการปรับบรรทัดฐาน (Normalization) ในระดับใดที่มีเป้าหมายเพื่อล้างค่าซ้ำแบบสับกรุ๊ป (Partial Dependency) ออกจากตาราง โดยตรวจสอบว่าแอตทริบิวต์ที่ไม่ใช่คีย์หลัก ต้องขึ้นตรงกับคีย์หลักทุกส่วนอย่างแท้จริง',
    options: [
      '1st Normal Form (1NF)',
      '2nd Normal Form (2NF)',
      '3rd Normal Form (3NF)',
      'Boyce-Codd Normal Form (BCNF)'
    ],
    correctIndex: 1,
    explanation: '2nd Normal Form (2NF) มีเงื่อนไขคือ: 1. ต้องผ่านขั้นตอน 1NF แล้ว และ 2. ต้องไม่มีการขึ้นตรงกับคีย์เพียงบางส่วน (No Partial Dependency) หมายความว่าข้อมูลทุกคอลัมน์ที่ไม่ใช่คีย์หลัก จะต้องขึ้นตรงกับคีย์หลักเต็มรูปแบบ (Composite Key) เท่านั้น'
  },
  {
    id: 'db-3',
    category: 'database',
    categoryLabel: 'ฐานข้อมูลและการวิเคราะห์ระบบ',
    questionText: 'คำสั่ง SQL ใดที่ใช้ร่วมกับฟังก์ชันสรุปผล (Aggregate Function เช่น SUM, AVG) เพื่อคัดกรองข้อมูลผลลัพธ์ของกลุ่มตามเงื่อนไขที่กำหนดขึ้น',
    options: [
      'WHERE',
      'GROUP BY',
      'HAVING',
      'SELECT DISTINCT'
    ],
    correctIndex: 2,
    explanation: 'HAVING ใช้กำหนดเงื่อนไขการคัดเลือกกลุ่มข้อมูลหลังจากผ่านคำสั่ง GROUP BY มาแล้ว (ใช้ร่วมกับฟังก์ชัน Aggregate ได้ เช่น HAVING SUM(price) > 500) ต่างจาก WHERE ที่ใช้คัดกรองแถวก่อนทำการจัดกลุ่มข้อมูล'
  },
  {
    id: 'db-4',
    category: 'database',
    categoryLabel: 'ฐานข้อมูลและการวิเคราะห์ระบบ',
    questionText: 'คุณสมบัติของระบบฐานข้อมูลที่ดีเรียกว่าคุณสมบัติ ACID ข้อใดหมายถึง "Consistency" อย่างถูกต้องที่สุด',
    options: [
      'ธุรกรรมฐานข้อมูลต้องทำงานสำเร็จทั้งหมด หรือหากล้มเหลวต้องย้อนกลับไปจุดเริ่มต้น 100%',
      'ข้อมูลจะต้องถูกบันทึกอย่างถาวรในฐานข้อมูลและไม่สูญหายแม้เครื่องเซิร์ฟเวอร์จะดับลง',
      'ธุรกรรมต้องยึดมั่นในกฎความถูกต้อง (Constraints/Rules) เพื่อนำพาฐานข้อมูลจากสถานะที่ถูกต้องหนึ่งไปสู่อีกสถานะหนึ่งที่ถูกต้องเสมอ',
      'ธุรกรรมที่ทำงานพร้อมกันจะต้องดำเนินไปอย่างแยกขาดจากกัน ไม่ส่งผลกระทบระหว่างดำเนินการ'
    ],
    correctIndex: 2,
    explanation: 'Consistency ในแนวคิด ACID หมายถึงความสอดคล้องความถูกต้องของข้อมูล การทำทรานแซกชันจะต้องไม่ทำให้กฎความถูกต้องของฐานข้อมูลเสียหาย (เช่น Foreign Key, Unique constraints) และรักษาความสมบูรณ์ของระบบไว้ตลอดเวลา'
  },
  {
    id: 'db-5',
    category: 'database',
    categoryLabel: 'ฐานข้อมูลและการวิเคราะห์ระบบ',
    questionText: 'ในการออกแบบระบบวิเคราะห์ความคุ้มค่า (Systems Analysis) แผนภาพประเภทใดที่ใช้อธิบายขั้นตอนการไหลและโครงสร้างส่งผ่านข้อมูลทั้งหมดของระบบ (Data Flow) โดยระบุทิศทาง แหล่งเก็บข้อมูล แหล่งส่งข้อมูล และกระบวนการแปลงข้อมูลอย่างครบถ้วน',
    options: [
      'Use Case Diagram',
      'Data Flow Diagram (DFD)',
      'Entity Relationship Diagram (ERD)',
      'Sequence Diagram'
    ],
    correctIndex: 1,
    explanation: 'Data Flow Diagram (DFD) หรือแผนภาพกระแสข้อมูล เป็นเครื่องมือหลักที่นักวิเคราะห์ระบบใช้จำลองและออกแบบกระแสไหลเวียนของข้อมูล แสดงให้เห็นว่าข้อมูลถูกส่งผ่านจากส่วนใดผ่านโปรเซสใด ไปเก็บที่คลังข้อมูลใด'
  },

  // CATEGORY: education_vocational
  {
    id: 'edu-1',
    category: 'education_vocational',
    categoryLabel: 'เทคโนโลยีและการจัดการอาชีวศึกษา',
    questionText: 'ตามพระราชบัญญัติการอาชีวศึกษา พ.ศ. 2551 การจัดการอาชีวศึกษาและการฝึกอบรมวิชาชีพมีกี่รูปแบบ และมีอะไรบ้าง',
    options: [
      '2 รูปแบบ คือ การเรียนในสถาบัน และการเรียนนอกสถาบัน',
      '3 รูปแบบ คือ การศึกษาในระบบ การศึกษานอกระบบ และการศึกษาระบบทวิภาคี',
      '4 รูปแบบ คือ ปวช. ปวส. ปริญญาตรีเทคโนโลยีสายปฏิบัติการ และหลักสูตรวิชาชีพระยะสั้น',
      '3 รูปแบบ คือ การศึกษาในระบบ การศึกษาทางเลือก และการศึกษาเรียนร่วมแบบบูรณาการ'
    ],
    correctIndex: 1,
    explanation: 'มาตรา 8 แห่ง พ.ร.บ. การอาชีวศึกษา พ.ศ. 2551 บัญญัติให้การจัดการอาชีวศึกษาและการฝึกอบรมวิชาชีพจัดได้ 3 รูปแบบ คือ: 1. การศึกษาในระบบ 2. การศึกษานอกระบบ และ 3. การศึกษาระบบทวิภาคี (ซึ่งเป็นการร่วมมืออย่างเป็นทางการระหว่างสถาบันและสถานประกอบการ)'
  },
  {
    id: 'edu-2',
    category: 'education_vocational',
    categoryLabel: 'เทคโนโลยีและการจัดการอาชีวศึกษา',
    questionText: 'ในการจัดกิจกรรมการเรียนรู้คอมพิวเตอร์และสารสนเทศสำหรับผู้เรียนอาชีวศึกษา ครูผู้ช่วยควรจัดกระบวนการเรียนรู้เน้นด้านใดมากที่สุดเพื่อสอดคล้องกับ "มาตรฐานวิชาชีพ"',
    options: [
      'เน้นการบรรยายทฤษฎีในห้องเรียนเพื่อให้สอบข้อเขียนผ่านเกณฑ์มาตรฐานสากล',
      'เน้นการฝึกทักษะปฏิบัติในห้องปฏิบัติการและจัดสถานการณ์จำลองตามลักษณะงานจริงในสถานประกอบการ (Active Learning & Competency-based)',
      'เน้นการคัดลอกโค้ดโปรแกรมตามหนังสือแบบเรียนเป็นขั้นตอนโดยละเว้นการทดลองเอง',
      'เน้นการให้นักเรียนศึกษาด้วยตนเองที่บ้านผ่านแพลตฟอร์มวิดีโอโดยไม่มีการควบคุมในชั้นเรียน'
    ],
    correctIndex: 1,
    explanation: 'การเรียนการสอนอาชีวศึกษาขับเคลื่อนด้วย "หลักสูตรฐานสมรรถนะ (Competency-based)" ดังนั้น ครูผู้ช่วยจึงต้องจัดกระบวนการเรียนรู้ที่เน้นให้ผู้เรียนเกิดสมรรถนะในการปฏิบัติงานได้จริง โดยใช้วิธีสอนที่เน้นการลงมือปฏิบัติ (Active Learning, Project-based) เพื่อเตรียมนักเรียนให้พร้อมสู่ตลาดแรงงาน'
  },
  {
    id: 'edu-3',
    category: 'education_vocational',
    categoryLabel: 'เทคโนโลยีและการจัดการอาชีวศึกษา',
    questionText: 'นโยบายการขับเคลื่อนของอาชีวศึกษาไทยในปัจจุบันที่มุ่งเน้นความร่วมมือกับภาคเอกชน เพื่อเปิดโอกาสให้นักเรียนเข้าไปทำงานจริงร่วมกับวิศวกรหรือช่างเทคนิคในรูปแบบทำงานควบคู่กับการเรียน เรียกว่าการจัดการเรียนรู้ลักษณะใด',
    options: [
      'Dual Education / อาชีวศึกษาระบบทวิภาคี',
      'Co-operative Study / การเรียนเรียนรู้ผ่านชุมชน',
      'Vocational Short-Course / หลักสูตรระยะสั้น',
      'Integrated Online Study / การเรียนรู้ออนไลน์แบบผสมผสาน'
    ],
    correctIndex: 0,
    explanation: 'อาชีวศึกษาระบบทวิภาคี (Dual Vocational Education) เป็นหัวใจสำคัญในการผลิตกำลังคนคุณภาพสูง โดยผู้เรียนเรียนภาคทฤษฎีที่สถานศึกษา และฝึกทักษะวิชาชีพภาคปฏิบัติในสถานประกอบการจริง ซึ่งตกลงทำความร่วมมือกันอย่างเป็นทางการตามกฎหมาย'
  },
  {
    id: 'edu-4',
    category: 'education_vocational',
    categoryLabel: 'เทคโนโลยีและการจัดการอาชีวศึกษา',
    questionText: 'เมื่อต้องการประยุกต์ใช้เทคโนโลยีปัญญาประดิษฐ์ (Generative AI) ในห้องเรียนอาชีวะวิชาการเขียนโปรแกรมคอมพิวเตอร์ บทบาทของครูผู้ช่วยที่เหมาะสมและถูกต้องที่สุดคือข้อใด',
    options: [
      'ห้ามผู้เรียนใช้ AI อย่างเด็ดขาดเพื่อป้องกันการลอกเลียนแบบ',
      'สอนให้ผู้เรียนเข้าใจทักษะการสั่งการ (Prompt Engineering) ตรวจสอบความถูกต้องของโค้ด และคิดวิเคราะห์เชิงวิพากษ์ (Critical Thinking) ต่อผลลัพธ์ที่ได้จาก AI',
      'ปล่อยให้นักเรียนใช้ AI ทำงานแทนทั้งหมดโดยที่ครูไม่ต้องตรวจคำตอบ',
      'ให้คะแนนความสวยงามของโค้ดที่คัดลอกจาก AI โดยไม่ต้องคำนึงถึงความเข้าใจของผู้เรียน'
    ],
    correctIndex: 1,
    explanation: 'ในยุคปัจจุบัน เทคโนโลยี AI เป็นเครื่องมือช่วยทำงานที่มีประโยชน์สูง บทบาทของครูอาชีวะยุคใหม่ไม่ใช่การสั่งห้าม แต่เป็นการชี้นำเชิงบวก (Facilitator) โดยสอนและแนะนำให้นักเรียนรู้วิธีสืบค้น การป้อนคำสั่งที่ถูกต้อง การตรวจหาข้อผิดพลาดของโค้ด (Debugging) และการคิดวิเคราะห์ผลลัพธ์เพื่อนำไปพัฒนาต่ออย่างมีจรรยาบรรณ'
  },
  {
    id: 'edu-5',
    category: 'education_vocational',
    categoryLabel: 'เทคโนโลยีและการจัดการอาชีวศึกษา',
    questionText: 'หลักสูตรประกาศนียบัตรวิชาชีพ (ปวช.) และประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.) ของสอศ. ในปัจจุบัน มุ่งพัฒนาผู้เรียนตามเกณฑ์ข้อใดหลักประการแรก',
    options: [
      'เกณฑ์การสอบคัดเลือกเพื่อศึกษาต่อในระดับอุดมศึกษาทั่วไป',
      'กรอบคุณวุฒิวิชาชีพแห่งชาติ (NQF) และมาตรฐานอาชีพที่ตรงตามความต้องการของตลาดแรงงาน',
      'แนวทางการทดสอบทางการศึกษาระดับชาติขั้นพื้นฐาน (O-NET)',
      'เกณฑ์การวัดพฤติกรรมจรรยาบรรณแบบเข้มงวดของครูทั่วไป'
    ],
    correctIndex: 1,
    explanation: 'หลักสูตรอาชีวศึกษา ปวช. และ ปวส. ยึดโยงโดยตรงกับ "กรอบคุณวุฒิวิชาชีพแห่งชาติ (National Qualifications Framework: NQF)" และมาตรฐานอาชีพของหน่วยงาน เช่น สถาบันคุณวุฒิวิชาชีพ (สคช.) หรือมาตรฐานกรมพัฒนาฝีมือแรงงาน เพื่อให้กำลังคนที่จบออกมาตรงตามความต้องการจริงของภาคการผลิตและบริการ'
  },
  // CATEGORY: math_parta
  {
    id: 'math-pa-1',
    category: 'math_parta',
    categoryLabel: 'คณิตศาสตร์และคิดวิเคราะห์ (ภาค ก)',
    questionText: 'พิจารณาอนุกรมตัวเลขต่อไปนี้: 3, 5, 9, 17, 33, ... ตัวเลขในลำดับถัดไปคือตัวเลือกใดจึงจะถูกต้องตามความสัมพันธ์',
    options: [
      '45',
      '65',
      '49',
      '68'
    ],
    correctIndex: 1,
    explanation: 'ความสัมพันธ์คือผลต่างระหว่างตัวเลขเพิ่มขึ้นเป็น 2 เท่าในแต่ละลำดับ (เพิ่มขึ้นแบบทวีคูณ): 3 (+2) -> 5 (+4) -> 9 (+8) -> 17 (+16) -> 33. ดังนั้น ตัวถัดไปจะต้องเพิ่มขึ้น +32 (16 x 2) ซึ่งก็คือ 33 + 32 = 65'
  },
  {
    id: 'math-pa-2',
    category: 'math_parta',
    categoryLabel: 'คณิตศาสตร์และคิดวิเคราะห์ (ภาค ก)',
    questionText: 'ถ้าไข่ไก่จำนวน 5 ฟอง ราคารวม 22 บาท หากต้องการซื้อไข่ไก่จำนวน 12 ฟอง จะต้องจ่ายเงินค่าไข่ไก่ทั้งหมดกี่บาท',
    options: [
      '48.5 บาท',
      '52.8 บาท',
      '50.4 บาท',
      '54.0 บาท'
    ],
    correctIndex: 1,
    explanation: 'ใช้วิธีเทียบบัญญัติไตรยางศ์: ไข่ไก่ 5 ฟอง ราคา 22 บาท แสดงว่าไข่ไก่ราคาฟองละ 22 / 5 = 4.4 บาท. ดังนั้น ซื้อไข่ไก่ 12 ฟอง จะคิดเป็นราคารวม 12 x 4.4 = 52.8 บาท'
  },
  {
    id: 'math-pa-3',
    category: 'math_parta',
    categoryLabel: 'คณิตศาสตร์และคิดวิเคราะห์ (ภาค ก)',
    questionText: 'ปัจจุบันเอื้อยอายุมากกว่าอ้าย 5 ปี และอ้ายมีอายุเป็น 3 เท่าของอู๊ด ถ้าหากอู๊ดมีอายุ 7 ปี ปัจจุบันนี้เอื้อยมีอายุเท่าใด',
    options: [
      '26 ปี',
      '21 ปี',
      '15 ปี',
      '12 ปี'
    ],
    correctIndex: 0,
    explanation: 'คำนวณจากอายุน้อยที่สุดย้อนกลับขึ้นไป: 1. อู๊ดอายุ 7 ปี. 2. อ้ายอายุเป็น 3 เท่าของอู๊ด ดังนั้นอ้ายอายุ 3 x 7 = 21 ปี. 3. เอื้อยอายุมากกว่าอ้าย 5 ปี ดังนั้นเอื้อยอายุ 21 + 5 = 26 ปี'
  },
  {
    id: 'math-pa-4',
    category: 'math_parta',
    categoryLabel: 'คณิตศาสตร์และคิดวิเคราะห์ (ภาค ก)',
    questionText: 'ในฟาร์มแห่งหนึ่งมี สุนัข แมว และไก่ ในจำนวนที่เท่ากันทุกชนิด เมื่อนับจำนวนขาของสัตว์ทุกตัวรวมกันได้ 80 ขา ถามว่าในฟาร์มแห่งนี้มีแมวทั้งหมดกี่ตัว',
    options: [
      '8 ตัว',
      '10 ตัว',
      '12 ตัว',
      '15 ตัว'
    ],
    correctIndex: 0,
    explanation: 'สมมติให้สัตว์แต่ละชนิดมีจำนวน x ตัวเท่ากัน. 1. สุนัขมี 4 ขา รวมเป็น 4x ขา. 2. แมวมี 4 ขา รวมเป็น 4x ขา. 3. ไก่มี 2 ขา รวมเป็น 2x ขา. รวมขาทั้งหมดคือ 4x + 4x + 2x = 10x ขา. จากโจทย์ 10x = 80 ขา ดังนั้น x = 8. สรุปคือมีสัตว์แต่ละชนิดอย่างละ 8 ตัว ดังนั้นมีแมว 8 ตัว'
  },
  {
    id: 'math-pa-5',
    category: 'math_parta',
    categoryLabel: 'คณิตศาสตร์และคิดวิเคราะห์ (ภาค ก)',
    questionText: 'ในการสอบของห้องเรียนหนึ่งซึ่งมีนักเรียนทั้งหมด 40 คน พบว่ามีนักเรียนสอบผ่านวิชาคณิตศาสตร์ 25 คน สอบผ่านวิชาภาษาอังกฤษ 18 คน และสอบผ่านทั้งสองวิชา 8 คน จะมีนักเรียนที่ไม่ผ่านทั้งสองวิชาเลยกี่คน',
    options: [
      '3 คน',
      '5 คน',
      '8 คน',
      '10 คน'
    ],
    correctIndex: 1,
    explanation: 'ใช้ทฤษฎีเซต (แผนภาพเวนน์-ออยเลอร์): จำนวนคนที่สอบผ่านอย่างน้อยหนึ่งวิชา = ผ่านคณิต + ผ่านอังกฤษ - ผ่านทั้งสองวิชา = 25 + 18 - 8 = 35 คน. ดังนั้น จำนวนคนที่ไม่ผ่านทั้งสองวิชาเลย = จำนวนนักเรียนทั้งหมด - ผ่านอย่างน้อยหนึ่งวิชา = 40 - 35 = 5 คน'
  },
  // CATEGORY: thai_parta
  {
    id: 'thai-pa-1',
    category: 'thai_parta',
    categoryLabel: 'ภาษาไทย (ภาค ก)',
    questionText: 'คำในตัวเลือกใดที่สะกดได้ถูกต้องตามพจนานุกรมฉบับราชบัณฑิตยสถานทุกคำ',
    options: [
      'สังเกตุ, ปรากฏ',
      'สังเกต, ปรากฎ',
      'สังเกต, ปรากฏ',
      'สังเกตุ, ปรากฎ'
    ],
    correctIndex: 2,
    explanation: 'คำที่ถูกต้องคือ "สังเกต" (สะกดโดยไม่มีสระอุที่ ต.เต่า) และ "ปรากฏ" (ใช้ ต.ปฏัก สะกด มีหยักด้านล่างเพียงหยักเดียว ไม่ใช้ ฎ.ชฎา)'
  },
  {
    id: 'thai-pa-2',
    category: 'thai_parta',
    categoryLabel: 'ภาษาไทย (ภาค ก)',
    questionText: 'คำในข้อใดเลือกใช้ "ลักษณะนาม" ได้ถูกต้องตามหลักการใช้ภาษาไทยที่เป็นมาตรฐานที่สุด',
    options: [
      'เลื่อย 2 ปาก, ขลุ่ย 1 เลา',
      'เลื่อย 2 ปื้น, ขลุ่ย 1 เลา',
      'เลื่อย 2 อัน, ขลุ่ย 1 ตัว',
      'เลื่อย 2 ใบ, ขลุ่ย 1 อัน'
    ],
    correctIndex: 1,
    explanation: 'ตามหลักภาษาไทย ลักษณนามของ "เลื่อย" (เครื่องมือช่าง) คือ "ปื้น" และลักษณนามของ "ขลุ่ย" (เครื่องดนตรีประเภทเป่า) คือ "เลา" ดังนั้นตัวเลือกที่ถูกต้องคือ เลื่อย 2 ปื้น และขลุ่ย 1 เลา'
  },
  {
    id: 'thai-pa-3',
    category: 'thai_parta',
    categoryLabel: 'ภาษาไทย (ภาค ก)',
    questionText: 'จากประโยค: "ผู้มีคุณธรรมย่อมประพฤติดีปฏิบัติชอบเป็นที่ประจักษ์แก่สังคมทั่วไป" ประโยคดังกล่าวนี้ประกอบไปด้วยคำกริยาหลักทั้งหมดกี่คำ',
    options: [
      '2 คำ',
      '3 คำ',
      '4 คำ',
      '5 คำ'
    ],
    correctIndex: 1,
    explanation: 'คำกริยาในประโยคนี้มีทั้งหมด 3 คำ ได้แก่: 1. "ประพฤติ" (กริยาหลัก) 2. "ปฏิบัติ" (กริยาหลัก) 3. "เป็น" (กริยาเชื่อม/วิกตรรถกริยา). ส่วนคำว่า "ย่อม" ทำหน้าที่เป็นกริยานุเคราะห์ (กริยาช่วย) และคำว่า "ประจักษ์" ทำหน้าที่เป็นคำวิเศษณ์ที่แปลว่าแจ่มแจ้ง'
  },
  {
    id: 'thai-pa-4',
    category: 'thai_parta',
    categoryLabel: 'ภาษาไทย (ภาค ก)',
    questionText: 'สำนวนไทยในข้อใด มีความหมายที่ตรงหรือใกล้เคียงที่สุดกับพฤติกรรม "ทำสิ่งใดด้วยความใจร้อน รีบเร่งเกินไปโดยไม่ไตร่ตรองให้รอบคอบเสียก่อน"',
    options: [
      'จับปลาสองมือ',
      'ใจร้อนได้ยาก',
      'ด่วนได้ใจเร็ว',
      'ตกกระไดพลอยโจน'
    ],
    correctIndex: 2,
    explanation: 'สำนวน "ด่วนได้ใจเร็ว" หมายถึง การรีบเร่งใจร้อนทำสิ่งใดสิ่งหนึ่งเพื่อให้ได้ผลลัพธ์มาไวๆ โดยไม่ได้คิดวิเคราะห์หรือเตรียมการให้รอบคอบ มักทำให้เกิดความเสียหายหรือข้อผิดพลาดตามมา'
  },
  {
    id: 'thai-pa-5',
    category: 'thai_parta',
    categoryLabel: 'ภาษาไทย (ภาค ก)',
    questionText: 'คำคู่ใดที่มีความสัมพันธ์ทางความหมายในลักษณะที่เป็น "คำตรงกันข้าม" (Antonym) อย่างชัดเจนและถูกต้องที่สุด',
    options: [
      'สุภาพ - สตรี',
      'ทิฐิ - อิจฉา',
      'ประณีต - หยาบ',
      'ขยัน - ฉลาด'
    ],
    correctIndex: 2,
    explanation: '"ประณีต" หมายถึง ละเอียดลออ เรียบร้อย อ่อนโยน งดงาม ส่วนคำว่า "หยาบ" หมายถึง ไม่ละเอียด ไม่เรียบร้อย แข็งกระด้าง ดังนั้นคำทั้งสองจึงมีความหมายตรงกันข้ามกันโดยสิ้นเชิง'
  },
  // CATEGORY: english_parta
  {
    id: 'eng-pa-1',
    category: 'english_parta',
    categoryLabel: 'ภาษาอังกฤษ (ภาค ก)',
    questionText: 'Which of the following sentences is grammatically correct in standard English?',
    options: [
      'She don\'t likes study English.',
      'He has been studying English since three years.',
      'They have been playing football for two hours.',
      'She is more taller than her sister.'
    ],
    correctIndex: 2,
    explanation: 'Option 3 is correct (Present Perfect Continuous structure: Subject + have/has been + V.ing + for + period of time). Option 1 is incorrect (She doesn\'t like studying...). Option 2 is incorrect (since is used for starting point, "for three years" is correct). Option 4 is incorrect (more is redundant before comparative adjective "-ler": She is taller than...)'
  },
  {
    id: 'eng-pa-2',
    category: 'english_parta',
    categoryLabel: 'ภาษาอังกฤษ (ภาค ก)',
    questionText: 'If you want to ask someone about their career or professional occupation, which of the following questions is the most natural and grammatically correct?',
    options: [
      'What are you doing?',
      'What do you do?',
      'How is your work?',
      'Where is your job?'
    ],
    correctIndex: 1,
    explanation: '"What do you do?" is the standard and polite question used in English to ask someone what their job or profession is. "What are you doing?" asks about what they are doing at the exact moment of speaking.'
  },
  {
    id: 'eng-pa-3',
    category: 'english_parta',
    categoryLabel: 'ภาษาอังกฤษ (ภาค ก)',
    questionText: 'Choose the most appropriate and polite response to complete the following conversation:\n\nSomsri: "Thank you so much for helping me with my reports."\nJohn: "____________________"',
    options: [
      'Never mind it.',
      'Don\'t mention it.',
      'Yes, I can.',
      'No problem, please.'
    ],
    correctIndex: 1,
    explanation: '"Don\'t mention it" is a common, polite, and formal idiomatic response used to say "You\'re welcome" in English. It shows that the helper was glad to assist and that it was no trouble.'
  },
  {
    id: 'eng-pa-4',
    category: 'english_parta',
    categoryLabel: 'ภาษาอังกฤษ (ภาค ก)',
    questionText: 'Complete the sentence with the correct form of the verb:\n\n"The manager _______ to start the conference as soon as the main client arrives."',
    options: [
      'plan',
      'planning',
      'plans',
      'are planning'
    ],
    correctIndex: 2,
    explanation: '"The manager" is a third-person singular subject. Therefore, in the Present Simple tense, the verb must end with "s/es", which is "plans".'
  },
  {
    id: 'eng-pa-5',
    category: 'english_parta',
    categoryLabel: 'ภาษาอังกฤษ (ภาค ก)',
    questionText: 'Which of the following English words is the closest synonym of the word "efficient"?',
    options: [
      'lazy',
      'productive',
      'slow',
      'expensive'
    ],
    correctIndex: 1,
    explanation: '"Efficient" means working in a well-organized and competent way, achieving maximum productivity with minimum wasted effort. "Productive" is the closest synonym, as both relate to high-yielding, successful, and effective work output.'
  }
];
