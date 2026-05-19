// Equipos clasificados al Mundial 2026 — datos oficiales sorteo 5 Dic 2025
const teams = {
  // Grupo A
  'Mexico': { group: 'A', confirmed: true },
  'South Africa': { group: 'A', confirmed: true },
  'South Korea': { group: 'A', confirmed: true },
  'Czech Republic': { group: 'A', confirmed: true },

  // Grupo B
  'Canada': { group: 'B', confirmed: true },
  'Bosnia and Herzegovina': { group: 'B', confirmed: true },
  'Qatar': { group: 'B', confirmed: true },
  'Switzerland': { group: 'B', confirmed: true },

  // Grupo C
  'Brazil': { group: 'C', confirmed: true },
  'Morocco': { group: 'C', confirmed: true },
  'Haiti': { group: 'C', confirmed: true },
  'Scotland': { group: 'C', confirmed: true },

  // Grupo D
  'United States': { group: 'D', confirmed: true },
  'Paraguay': { group: 'D', confirmed: true },
  'Australia': { group: 'D', confirmed: true },
  'Turkey': { group: 'D', confirmed: true },

  // Grupo E
  'Germany': { group: 'E', confirmed: true },
  'Curacao': { group: 'E', confirmed: true },
  'Ivory Coast': { group: 'E', confirmed: true },
  'Ecuador': { group: 'E', confirmed: true },

  // Grupo F
  'Netherlands': { group: 'F', confirmed: true },
  'Japan': { group: 'F', confirmed: true },
  'Sweden': { group: 'F', confirmed: true },
  'Tunisia': { group: 'F', confirmed: true },

  // Grupo G
  'Belgium': { group: 'G', confirmed: true },
  'Egypt': { group: 'G', confirmed: true },
  'Iran': { group: 'G', confirmed: true },
  'New Zealand': { group: 'G', confirmed: true },

  // Grupo H
  'Spain': { group: 'H', confirmed: true },
  'Cape Verde': { group: 'H', confirmed: true },
  'Saudi Arabia': { group: 'H', confirmed: true },
  'Uruguay': { group: 'H', confirmed: true },

  // Grupo I
  'France': { group: 'I', confirmed: true },
  'Senegal': { group: 'I', confirmed: true },
  'Iraq': { group: 'I', confirmed: true },
  'Norway': { group: 'I', confirmed: true },

  // Grupo J
  'Argentina': { group: 'J', confirmed: true },
  'Algeria': { group: 'J', confirmed: true },
  'Austria': { group: 'J', confirmed: true },
  'Jordan': { group: 'J', confirmed: true },

  // Grupo K
  'Portugal': { group: 'K', confirmed: true },
  'DR Congo': { group: 'K', confirmed: true },
  'Uzbekistan': { group: 'K', confirmed: true },
  'Colombia': { group: 'K', confirmed: true },

  // Grupo L
  'England': { group: 'L', confirmed: true },
  'Croatia': { group: 'L', confirmed: true },
  'Ghana': { group: 'L', confirmed: true },
  'Panama': { group: 'L', confirmed: true },
};

const groupOrder = ['A','B','C','D','E','F','G','H','I','J','K','L'];

// Agrupar equipos por grupo
const teamsByGroup = {};
for (const t of Object.keys(teams)) {
  const g = teams[t].group;
  if (!teamsByGroup[g]) teamsByGroup[g] = [];
  teamsByGroup[g].push(t);
}

module.exports = { teams, teamsByGroup, groupOrder };
