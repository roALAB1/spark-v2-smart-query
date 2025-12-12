/**
 * Spark V2 - Query Validation Logic
 * 7-rule validation system with 0-100 scoring
 */

export type SearchMode = 'intent' | 'b2b';

export interface ValidationRule {
  id: string;
  name: string;
  description: string;
  weight: number;
  check: (query: string, mode: SearchMode) => {
    passed: boolean;
    score: number;
    message: string;
    details?: string;
  };
}

export interface ValidationResult {
  overallScore: number;
  passed: boolean;
  rules: Array<{
    id: string;
    name: string;
    passed: boolean;
    score: number;
    message: string;
    details?: string;
    weight: number;
  }>;
  suggestions: string[];
}

// Vague terms that reduce query quality
const VAGUE_TERMS = [
  'best',
  'top',
  'leading',
  'innovative',
  'cutting-edge',
  'revolutionary',
  'game-changing',
  'world-class',
  'premier',
  'ultimate',
];

// Question words that indicate wrong format
const QUESTION_WORDS = ['what', 'where', 'when', 'who', 'why', 'how', 'which'];

// Specificity indicators (good terms)
const SPECIFIC_TERMS = [
  'saas',
  'b2b',
  'enterprise',
  'startup',
  'series',
  'revenue',
  'employees',
  'founded',
  'location',
  'industry',
  'technology',
  'platform',
];

/**
 * Rule 1: Length Check (10-500 characters)
 */
const lengthRule: ValidationRule = {
  id: 'length',
  name: 'Length Check',
  description: 'Query should be 10-500 characters',
  weight: 10,
  check: (query: string) => {
    const length = query.trim().length;
    
    if (length < 10) {
      return {
        passed: false,
        score: 0,
        message: 'Query too short',
        details: `${length} characters (minimum 10)`,
      };
    }
    
    if (length > 500) {
      return {
        passed: false,
        score: 50,
        message: 'Query too long',
        details: `${length} characters (maximum 500)`,
      };
    }
    
    // Optimal length: 20-200 characters
    if (length >= 20 && length <= 200) {
      return {
        passed: true,
        score: 100,
        message: 'Optimal length',
        details: `${length} characters`,
      };
    }
    
    // Acceptable but not optimal
    return {
      passed: true,
      score: 80,
      message: 'Acceptable length',
      details: `${length} characters`,
    };
  },
};

/**
 * Rule 2: Vague Terms Check
 */
const vagueTermsRule: ValidationRule = {
  id: 'vague-terms',
  name: 'Vague Terms',
  description: 'Avoid marketing language and vague terms',
  weight: 15,
  check: (query: string) => {
    const lowerQuery = query.toLowerCase();
    const foundVagueTerms = VAGUE_TERMS.filter((term) =>
      lowerQuery.includes(term)
    );
    
    if (foundVagueTerms.length === 0) {
      return {
        passed: true,
        score: 100,
        message: 'No vague terms detected',
      };
    }
    
    if (foundVagueTerms.length === 1) {
      return {
        passed: false,
        score: 70,
        message: 'Contains vague term',
        details: `Found: "${foundVagueTerms[0]}"`,
      };
    }
    
    return {
      passed: false,
      score: 40,
      message: 'Contains multiple vague terms',
      details: `Found: ${foundVagueTerms.join(', ')}`,
    };
  },
};

/**
 * Rule 3: Question Format Check
 */
const questionFormatRule: ValidationRule = {
  id: 'question-format',
  name: 'Question Format',
  description: 'Use keywords, not questions',
  weight: 15,
  check: (query: string) => {
    const lowerQuery = query.toLowerCase().trim();
    const startsWithQuestion = QUESTION_WORDS.some((word) =>
      lowerQuery.startsWith(word + ' ')
    );
    const hasQuestionMark = query.includes('?');
    
    if (startsWithQuestion || hasQuestionMark) {
      return {
        passed: false,
        score: 30,
        message: 'Query formatted as question',
        details: 'Use keywords instead of questions',
      };
    }
    
    return {
      passed: true,
      score: 100,
      message: 'Proper keyword format',
    };
  },
};

/**
 * Rule 4: Specificity Check
 */
const specificityRule: ValidationRule = {
  id: 'specificity',
  name: 'Specificity',
  description: 'Include specific, concrete terms',
  weight: 20,
  check: (query: string) => {
    const lowerQuery = query.toLowerCase();
    const specificTermsFound = SPECIFIC_TERMS.filter((term) =>
      lowerQuery.includes(term)
    ).length;
    
    // Check for numbers (often indicate specificity)
    const hasNumbers = /\d/.test(query);
    
    if (specificTermsFound >= 2 || (specificTermsFound >= 1 && hasNumbers)) {
      return {
        passed: true,
        score: 100,
        message: 'Highly specific query',
        details: `${specificTermsFound} specific terms found`,
      };
    }
    
    if (specificTermsFound === 1 || hasNumbers) {
      return {
        passed: true,
        score: 80,
        message: 'Moderately specific',
        details: `${specificTermsFound} specific terms found`,
      };
    }
    
    return {
      passed: false,
      score: 50,
      message: 'Lacks specificity',
      details: 'Add more concrete terms',
    };
  },
};

/**
 * Rule 5: Keyword Density Check
 */
const keywordDensityRule: ValidationRule = {
  id: 'keyword-density',
  name: 'Keyword Density',
  description: 'Avoid excessive keyword repetition',
  weight: 10,
  check: (query: string) => {
    const words = query.toLowerCase().split(/\s+/);
    const wordCount: Record<string, number> = {};
    
    words.forEach((word) => {
      if (word.length > 3) {
        // Only count words longer than 3 chars
        wordCount[word] = (wordCount[word] || 0) + 1;
      }
    });
    
    const maxRepetition = Math.max(...Object.values(wordCount), 0);
    const totalWords = words.length;
    
    if (maxRepetition === 1) {
      return {
        passed: true,
        score: 100,
        message: 'No keyword repetition',
      };
    }
    
    if (maxRepetition === 2 && totalWords > 5) {
      return {
        passed: true,
        score: 90,
        message: 'Minimal repetition',
      };
    }
    
    if (maxRepetition === 2) {
      return {
        passed: false,
        score: 70,
        message: 'Some keyword repetition',
        details: 'Consider varying your terms',
      };
    }
    
    return {
      passed: false,
      score: 40,
      message: 'Excessive keyword repetition',
      details: 'Use more varied terminology',
    };
  },
};

/**
 * Rule 6: Mode Alignment Check
 */
const modeAlignmentRule: ValidationRule = {
  id: 'mode-alignment',
  name: 'Mode Alignment',
  description: 'Query matches selected search mode',
  weight: 15,
  check: (query: string, mode: SearchMode) => {
    const lowerQuery = query.toLowerCase();
    
    // Intent mode indicators
    const intentIndicators = [
      'looking for',
      'want to',
      'need to',
      'interested in',
      'planning to',
      'considering',
    ];
    
    // B2B mode indicators
    const b2bIndicators = [
      'company',
      'companies',
      'business',
      'enterprise',
      'saas',
      'b2b',
      'revenue',
      'employees',
      'founded',
    ];
    
    const hasIntentIndicators = intentIndicators.some((indicator) =>
      lowerQuery.includes(indicator)
    );
    const hasB2BIndicators = b2bIndicators.some((indicator) =>
      lowerQuery.includes(indicator)
    );
    
    if (mode === 'intent') {
      if (hasB2BIndicators && !hasIntentIndicators) {
        return {
          passed: false,
          score: 60,
          message: 'Query seems more suited for B2B mode',
          details: 'Consider switching to B2B search',
        };
      }
      
      return {
        passed: true,
        score: 100,
        message: 'Aligned with Intent mode',
      };
    }
    
    if (mode === 'b2b') {
      if (hasIntentIndicators && !hasB2BIndicators) {
        return {
          passed: false,
          score: 60,
          message: 'Query seems more suited for Intent mode',
          details: 'Consider switching to Intent search',
        };
      }
      
      if (!hasB2BIndicators) {
        return {
          passed: false,
          score: 70,
          message: 'Lacks B2B-specific terms',
          details: 'Add company-specific criteria',
        };
      }
      
      return {
        passed: true,
        score: 100,
        message: 'Aligned with B2B mode',
      };
    }
    
    return {
      passed: true,
      score: 100,
      message: 'Mode alignment OK',
    };
  },
};

/**
 * Rule 7: Actionability Check
 */
const actionabilityRule: ValidationRule = {
  id: 'actionability',
  name: 'Actionability',
  description: 'Query is clear and actionable',
  weight: 15,
  check: (query: string) => {
    const words = query.trim().split(/\s+/);
    const wordCount = words.length;
    
    // Too few words = not actionable
    if (wordCount < 3) {
      return {
        passed: false,
        score: 40,
        message: 'Too vague to be actionable',
        details: 'Add more context and details',
      };
    }
    
    // Check for stop words only
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at'];
    const meaningfulWords = words.filter(
      (word) => !stopWords.includes(word.toLowerCase())
    );
    
    if (meaningfulWords.length < 2) {
      return {
        passed: false,
        score: 50,
        message: 'Lacks meaningful content',
        details: 'Add more specific terms',
      };
    }
    
    // Good actionability
    if (wordCount >= 5 && meaningfulWords.length >= 4) {
      return {
        passed: true,
        score: 100,
        message: 'Clear and actionable',
      };
    }
    
    return {
      passed: true,
      score: 80,
      message: 'Reasonably actionable',
    };
  },
};

/**
 * All validation rules
 */
const ALL_RULES: ValidationRule[] = [
  lengthRule,
  vagueTermsRule,
  questionFormatRule,
  specificityRule,
  keywordDensityRule,
  modeAlignmentRule,
  actionabilityRule,
];

/**
 * Validate a query against all rules
 */
export function validateQuery(
  query: string,
  mode: SearchMode
): ValidationResult {
  const results = ALL_RULES.map((rule) => {
    const result = rule.check(query, mode);
    return {
      id: rule.id,
      name: rule.name,
      passed: result.passed,
      score: result.score,
      message: result.message,
      details: result.details,
      weight: rule.weight,
    };
  });
  
  // Calculate weighted overall score
  const totalWeight = ALL_RULES.reduce((sum, rule) => sum + rule.weight, 0);
  const weightedScore = results.reduce(
    (sum, result) => sum + (result.score * result.weight) / 100,
    0
  );
  const overallScore = Math.round((weightedScore / totalWeight) * 100);
  
  // Generate suggestions
  const suggestions: string[] = [];
  results.forEach((result) => {
    if (!result.passed && result.details) {
      suggestions.push(`${result.name}: ${result.details}`);
    }
  });
  
  return {
    overallScore,
    passed: overallScore >= 70,
    rules: results,
    suggestions,
  };
}

/**
 * Get quality level based on score
 */
export function getQualityLevel(score: number): {
  level: 'excellent' | 'good' | 'fair' | 'poor';
  color: string;
  label: string;
} {
  if (score >= 90) {
    return { level: 'excellent', color: 'green', label: 'Excellent' };
  }
  if (score >= 70) {
    return { level: 'good', color: 'blue', label: 'Good' };
  }
  if (score >= 50) {
    return { level: 'fair', color: 'yellow', label: 'Fair' };
  }
  return { level: 'poor', color: 'red', label: 'Poor' };
}
