const db = require('./database');
const bcrypt = require('bcryptjs');

// Check if already seeded
const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
if (userCount > 0) {
  console.log('Database already seeded.');
  process.exit(0);
}

console.log('Seeding database...');

// Create default user
const hash = bcrypt.hashSync('demo123', 10);
db.prepare(`INSERT INTO users (id, username, hashed_password, display_name)
  VALUES (1, 'demo', ?, 'E. Hemingway')`).run(hash);

// Books
const books = [
  { title: '百年孤独', author: '加西亚·马尔克斯', genre: '魔幻现实', status: 'to_read', total_pages: 360 },
  { title: '瓦尔登湖', author: '亨利·戴维·梭罗', genre: '哲学', status: 'reading', total_pages: 312, current_page: 124 },
  { title: '人类简史', author: '尤瓦尔·赫拉利', genre: '历史', status: 'to_read', total_pages: 440 },
  { title: '设计心理学', author: '唐纳德·诺曼', genre: '设计', status: 'to_read', total_pages: 320 },
  { title: '被讨厌的勇气', author: '岸见一郎 / 古贺史健', genre: '哲学', status: 'reading', total_pages: 280, current_page: 150 },
  { title: '局外人', author: '阿尔贝·加缪', genre: '存在主义', status: 'completed', total_pages: 180, rating: 4 },
  { title: '月亮与六便士', author: '毛姆', genre: '文学', status: 'completed', total_pages: 280, rating: 5 },
  { title: '悉达多', author: '赫尔曼·黑塞', genre: '哲学', status: 'to_read', total_pages: 200 },
];
const insertBook = db.prepare(`INSERT INTO books (user_id,title,author,genre,status,total_pages,current_page,rating)
  VALUES (1,?,?,?,?,?,?,?)`);
for (const b of books) {
  insertBook.run(b.title, b.author, b.genre, b.status, b.total_pages, b.current_page || 0, b.rating || 0);
}

// Notes
const notes = [
  { book_id: 2, content: '我步入丛林，因为我希望生活得有意义，我希望活得深刻，并汲取生命中所有的精华。', tags: '自然,独处' },
  { book_id: 2, content: '重读这段，感觉梭罗不是在逃避，而是在寻找一种更锐利的感知力。城市里的喧嚣确实会让人感官迟钝。也许周末需要一次真正的独处。', tags: '独处' },
  { book_id: 1, content: '马孔多的雨下了四年十一个月零两天。这种对时间的夸张描写，反而比精确的数字更能传达那种绝望和漫长感。', tags: '马尔克斯,魔幻' },
];
const insertNote = db.prepare(`INSERT INTO notes (user_id,book_id,content,tags) VALUES (1,?,?,?)`);
for (const n of notes) {
  insertNote.run(n.book_id, n.content, n.tags);
}

// Rituals
const insertRitual = db.prepare(`INSERT INTO rituals (user_id,name,description,streak) VALUES (1,?,?,?)`);
insertRitual.run('晨读 30 分钟', '每天早晨阅读至少 30 分钟', 5);
insertRitual.run('晚间笔记', '睡前整理当日阅读笔记', 3);

// Chronicles
const insertChronicle = db.prepare(`INSERT INTO chronicles (user_id,book_id,title,content,entry_type) VALUES (1,?,?,?,?)`);
insertChronicle.run(2, '开始读《瓦尔登湖》', '今天开始读梭罗的瓦尔登湖，期待已久。', 'journal');
insertChronicle.run(2, '读完第二章节', '对简朴生活的描述让人深思。', 'milestone');

console.log('Done! User: demo / demo123');
process.exit(0);
