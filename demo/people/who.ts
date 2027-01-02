const NAMES = 'Ada Alex Ali Amir Ana Andrea Anh Arjun Ash Aya Bao Bea Ben Camille Carlos Chen Chris Clara Dana Dara David Deniz Elena Eli Emil Esra Eva Farah Felix Finn Grace Hana Hugo Ida Ines Ivan Jae Jamie Jin Jonas Jordan Jun Kai Kamal Kim Kofi Lea Lena Leo Lin Lou Luca Lucia Mads Mai Mara Marta Max Mei Mika Milan Min Mina Mira Nadia Nam Nia Nico Nina Noa Noor Nour Olga Omar Oscar Pablo Petra Quinn Rafa Rana Ravi Ren Rio Robin Rosa Ruth Sami Sana Sara Sasha Seo Sofia Soren Tariq Tess Theo Tomas Uma Vera Viktor Wen Yara Yuki Yusuf Zara Zoe'.split(' ')

const ANY = [
  'She still hasn\'t read it.', 'One more, then I sleep.', 'Did I lock the door?', 'I should call my mother.', 'Nobody noticed I left.', 'It\'s raining again.', 'I said yes. Why did I say yes?',
  'What was I looking for?', 'He has my eyes.', 'I miss the dog.', 'I know that song.', 'They all look so happy.', 'I\'ll start on Monday.', 'The neighbors are fighting again.', 'I never told anyone.',
  'Is this all there is?', 'I could just drive away.', 'My tea is cold.', 'I still have your key.', 'It\'s too quiet in here.', 'Please let it be good news.', 'I forgot to eat.', 'That was the last photo of us.',
  'I think I\'m happy. I think this is it.', 'Who is typing?', 'I should have gone.', 'Don\'t look at the price.', 'Just one reply. Just one.', 'I can hear the clock.', 'We used to talk all night.', 'It still smells like you.',
  'I can\'t remember the color of her coat.', 'Why is it always me?', 'Tomorrow I\'ll tell them.', 'I made it. Nobody knows yet.', 'I left the window open.', 'Was that a knock?', 'I want to go home. I am home.',
]
const YOUNG = ['Everyone got invited.', 'I have a test in the morning.', 'They can\'t find out.', 'I grew two centimeters.', 'I don\'t want to move again.', 'Five more minutes.', 'Nobody sat next to me.', 'When I\'m older I\'ll leave.']
const WORKING = ['Rent is due on Friday.', 'The baby is finally asleep.', 'I hate this job.', 'If I quit now, we have three months.', 'I got the job. I got it.', 'I\'m too tired to dream.', 'We need a bigger place.', 'The test was positive.']
const OLD = ['We danced here once.', 'The doctor said spring.', 'The children never call.', 'I still set two plates.', 'I was beautiful, you know.', 'Sixty years. Where did it go?', 'I can\'t read the small letters.', 'I would do it all again.']

export const PLANTED = 'Someone is watching me.'

const mixed = (x: number) => {
  x = Math.imul(x ^ x >>> 16, 0x7feb352d)
  x = Math.imul(x ^ x >>> 15, 0x846ca68b)
  return (x ^ x >>> 16) >>> 0
}
const roll = (i: number, k: number, n: number) => mixed(Math.imul(i, 32) + k >>> 0) % n

export function who(i: number) {
  const age = 16 + Math.min(roll(i, 13, 69), roll(i, 23, 69)), own = age < 20 ? YOUNG : age > 62 ? OLD : WORKING, list = roll(i, 20, 3) ? ANY : own
  return { name: `${NAMES[roll(i, 21, NAMES.length)]}, ${age}`, thought: list[roll(i, 22, list.length)] }
}
