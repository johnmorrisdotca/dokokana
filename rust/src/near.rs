// Myers' bit vectors with Hyyrö's adjacent swap, anchored at the start of a form.
// Scores are in quarters of a mistake. At equal distance, prefer the whole
// form, then a prefix of equal length, then one a letter shorter or longer.
pub(crate) struct Distance {
    places: [u32; 128],
    needed: u32,
    size: usize,
    most: usize,
}

// Missing letters cost at least one edit each. A collision or repetition
// can admit extra forms, which the exact UTF-16 comparison then checks.
pub(crate) fn letters(text: &str) -> u32 {
    text.bytes().fold(0, |bits, b| bits | (1 << (b & 31)))
}

impl Distance {
    pub fn new(query: &str, most: usize) -> Self {
        let mut places = [0; 128];
        let mut needed = 0;
        let mut size = 0;
        for (i, unit) in query.encode_utf16().take(31).enumerate() {
            if let Some(bits) = places.get_mut(unit as usize) {
                *bits |= 1 << i;
                needed |= 1 << (unit & 31);
            }
            size += 1;
        }
        Self { places, needed, size, most }
    }

    pub fn score(&self, form: &str, held: u32) -> Option<usize> {
        let size = self.size;
        let most = self.most;
        if size == 0 || (self.needed & !held).count_ones() as usize > most {
            return None;
        }
        let top = 1 << (size - 1);
        let (mut up, mut down, mut same, mut before) = (u32::MAX, 0, 0, 0);
        let mut distance = size;
        let mut shorter = usize::MAX;
        let mut level = usize::MAX;
        let mut longer = usize::MAX;
        let mut length = 0;
        for unit in form.encode_utf16() {
            length += 1;
            if length > size + most {
                break;
            }
            let here = self.places.get(unit as usize).copied().unwrap_or(0);
            let swapped = ((!same & here) << 1) & before;
            same = (((here & up).wrapping_add(up)) ^ up) | here | down | swapped;
            let mut more = down | !(same | up);
            let less = same & up;
            if more & top != 0 {
                distance += 1;
            } else if less & top != 0 {
                distance -= 1;
            }
            more = (more << 1) | 1;
            down = same & more;
            up = (less << 1) | !(same | more);
            before = here;
            if length + 1 == size {
                shorter = distance;
            } else if length == size {
                level = distance;
            } else if length == size + 1 {
                longer = distance;
            }
            if (length == most + 2 || length == most + 4) && shorter > most && !self.within(up, down, length) {
                break;
            }
        }
        let mut best = None;
        if (size.saturating_sub(most)..=size + most).contains(&length) && distance <= most {
            best = Some(distance * 4);
        }
        if length > size {
            if level <= most {
                best = Some(best.map_or(level * 4 + 2, |n| n.min(level * 4 + 2)));
            }
            let other = shorter.min(longer);
            if other <= most {
                best = Some(best.map_or(other * 4 + 3, |n| n.min(other * 4 + 3)));
            }
        }
        best
    }

    // If no cell of this column is close enough, no later column can recover.
    fn within(&self, up: u32, down: u32, length: usize) -> bool {
        let mut distance = length;
        for i in 0..self.size.min(length + self.most) {
            distance += ((up >> i) & 1) as usize;
            distance -= ((down >> i) & 1) as usize;
            if distance <= self.most {
                return true;
            }
        }
        false
    }
}
