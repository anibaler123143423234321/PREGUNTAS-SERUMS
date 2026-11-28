export function calculateScore(questions, userAnswers) {
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const categoryStats = {};

  questions.forEach((q) => {
    const userAns = userAnswers[q.id];
    const cat = q.category || 'general';

    if (!categoryStats[cat]) {
      categoryStats[cat] = {
        total: 0,
        correct: 0,
        incorrect: 0,
        unanswered: 0
      };
    }

    categoryStats[cat].total += 1;

    if (!userAns) {
      unansweredCount += 1;
      categoryStats[cat].unanswered += 1;
    } else if (userAns === q.correctAnswer) {
      correctCount += 1;
      categoryStats[cat].correct += 1;
    } else {
      incorrectCount += 1;
      categoryStats[cat].incorrect += 1;
    }
  });

  const totalQuestions = questions.length;
  // Calificación vigesimal oficial peruana (0.00 a 20.00)
  const vigesimalGrade = totalQuestions > 0 ? (correctCount / totalQuestions) * 20 : 0;
  const percentage = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
  const isPassed = vigesimalGrade >= 11.0;

  // Lectura de la nota (sin cifras inventadas: solo rangos de la escala vigesimal)
  let feedback = {
    title: 'Por debajo de 11',
    badge: 'Por reforzar',
    color: 'var(--danger)',
    message: 'Repasa las áreas con menos aciertos en el modo tutor y en tu banco de errores, y vuelve a intentarlo.'
  };

  if (vigesimalGrade >= 17.0) {
    feedback = {
      title: 'Nota muy alta',
      badge: '17 o más',
      color: 'var(--success)',
      message: 'Dominas la clínica y las normas técnicas de este examen. Revisa tus errores para cerrar los últimos vacíos.'
    };
  } else if (vigesimalGrade >= 14.0) {
    feedback = {
      title: 'Buena nota',
      badge: 'Entre 14 y 16.99',
      color: 'var(--success)',
      message: 'Tienes una base sólida. Refuerza las áreas con menos aciertos que ves abajo.'
    };
  } else if (vigesimalGrade >= 11.0) {
    feedback = {
      title: 'Aprobado',
      badge: 'Sobre la nota de referencia',
      color: 'var(--warning)',
      message: 'Pasaste la nota de referencia de 11. Gana margen repasando las áreas con menos aciertos.'
    };
  }

  return {
    totalQuestions,
    correctCount,
    incorrectCount,
    unansweredCount,
    vigesimalGrade: parseFloat(vigesimalGrade.toFixed(2)),
    percentage: parseFloat(percentage.toFixed(1)),
    isPassed,
    feedback,
    categoryStats
  };
}
