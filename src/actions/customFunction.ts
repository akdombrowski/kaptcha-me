import "server-only";

// const crypto = require("crypto");
import crypto from "crypto";

import { gameThemes, type GameTheme } from "@/utils/gameThemes";
import racing from "../../public/kaptchame-links/racing.json";
import seeingDouble from "../../public/kaptchame-links/seeingDouble.json";
import ahhhhhh from "../../public/kaptchame-links/ahhhhhh.json";
import bitwarden from "../../public/kaptchame-links/bitwarden.json";
import anthroid from "../../public/kaptchame-links/anthroid.json";

export interface Challenges {
  themeSrc: string;
  code: string;
  renderings: Renderings;
  posArray: Array<Number>;
  positions: Array<Number>;
  positionsSorted: Array<Number>;
  posArrayLength: number;
  noLuck: number;
  posOverlapping: {
    withoutOverlap: number;
    withPartialOverlap: number;
    withOverlap: number;
    withRandom: number;
  };
  maxNumPosWOOverlap: number;
  numDirectOverlaps: number;
}

export interface Renderings {
  [key: string | number]: { value: string; pos: number; img: string };
}

/**
 * Return a random integer between 0 and the provided max value (exclusive of
 *  max value).
 * @param max - the maximum value to use with Math.random()
 * @returns A random number between 0 and the max value provided.
 */
const floorRND = (max) => {
  // const rnd = Math.random();
  // const rndValUsingMax = rnd * max;
  let maxAbs = Math.abs(max);
  const rnd = crypto.randomInt(maxAbs);
  if (max > 0) {
    return Math.floor(rnd);
  } else {
    return Math.floor(rnd) * -1;
  }
};

const shuffleArray = (array) => {
  let currentIndex = array.length;
  let randomIndex = 0;

  // While there remain elements to shuffle.
  while (currentIndex != 0) {
    // Pick a remaining element.
    randomIndex = floorRND(currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex],
      array[currentIndex],
    ];
  }

  // unnecessary to use since this modifies the array in place, and this will
  // modify the original array argument where this func is called from
  return array;
};

/**
 * It calculates a random number to place the col containing an img
 * min value is 0 to keep from going off screen to the left
 * max value is 100 - imgSize since I'm using this value as a percentage
 * and imgSize should be in vw units
 * @param imgSize - the width of the div containing the image
 * @returns A random number
 */
const getRNDPos = (imgSize) => {
  // use max to make sure we don't choose a negative value
  const maxPositionFromLeftEdge = 100 - imgSize;
  return Math.max(0, floorRND(maxPositionFromLeftEdge));
};

const getMinOverlapNeeded = (imgSize, maxNumPosWOOverlap, numOfMes) => {
  // actually don't want to go through at an overlap then increase overlap
  // because we'll get more overlap on some that we might've been able to avoid
  // if we started out spacing out imgs with the min overlap required given how
  // many imgs we need to show
  // we can use the following formula
  // imgSize - floor(maxNumPosAvail / difficultyNum)
  //
  // if we have more imgs we need to show than the max num of imgs without
  // overlap should try starting at a rnd pos between 0 and imgSize - 1
  // That way, avoid leaving too much space for another img to fit in
  // so if img width is 5, start at a pos between 0 - 4
  // as long as we choose a rnd img to put at each successive spaced out pos
  // we'll have our randomization
  // otherwise, we can choose rnd nums and make sure there isn't another pos
  // claimed within imgSize of it
  //
  //
  // num of times we've gone through a full set of pos overlapping at an
  // overlap value
  // Example:
  // if we have an img size of 5, we want to have a max pos of
  // 100 - imgSize = 95, so it has room to display, <95>,96,97,98,99
  // which equates to 95 + 1 = 96 (remember 0 is a possible pos) positions to
  // work with
  // we can fit floor(96 / 5) = 19 imgs in the window since each img takes up 5
  // positions in our imgSize = 5 example
  // Which leaves us with 96 - 19 = 77 pos left to work with
  //
  // if we start with an overlap of 1, our "width" changes from 5 to 4
  // We can think of this in terms of how many positions we need to reserve for
  // space between the current img pos and the previous one
  //
  // We can just consider one side since the next img will have
  // the other side of the previous img covered,
  // i.e., if we reserve 3 pos to the left of img a, and the next img is img b,
  // then the 3 pos we reserve for the left of img b will also be the 3 pos we
  // need to reserve to the right of img a
  // xxxAxxxB
  // so if we've got an overlap of 0, an img width of 5, then we need to
  // reserve 5 - 1 - 0 = 4 positions
  // if we've got an overlap of 1, then
  // 5 - 1 - 1 = 3 pos
  // or we can think of, with an overlap of 1, each img taking up 4 pos instead
  // of 5
  // which means with an img overlap of 1, a max pos avail of 96, we can fit
  // 96 / 4 = 24 imgs
  // or
  // 96 / (5 - 1) = 24
  // maxNumPosAvail / (imgSize - overlap) = maxNumClaimedPos
  //
  // at overlap of 3, img width of 10
  // floor(96 / (10 - 3)) = floor(96 / 7) = 13 imgs
  //
  // to find the size of the current min overlap we can reverse that
  // the img width minus (the max num of pos divided by the max num of claimed pos possible at that overlap)
  // maxNumPosAvail / numClaimedPos = imgSize - overlap
  // want to take the floor of the division result
  // imgSize - floor(maxNumPosAvail / numClaimedPos)
  // or
  // ceil of the total formula's result
  // ceil(imgSize - (maxNumPosAvail / numClaimedPos))
  //
  // but this gives the max num of pos at that overlap with the claimed pos
  // spaced out perfectly evenly
  // since we start with a rnd num that might not be true
  // we could try with this min overlap until we can't find a pos that fits,
  // then move to overlap + 1
  // but is there a way to calc this value or calc the num of pos we can fill
  // with a certain overlap given a certain num of unclaimed pos remaining?
  //
  //
  // Reserving 4 pos to the right of a claimed pos will give us a width of 5,
  // so with an overlap of 1 we want to reserve only 4 - 1 = 3 positions next
  // to each img
  //
  // if any imgs are close enough to the edge where there aren't enough pos to
  // reserve,
  // e.g., the img a is at pos 1,
  // then there's only 1 pos, pos 0, to reserve
  // xA
  // 01
  // we can change that to say if we're reserving 3 pos to the left of each
  // img and an img is less than 3 pos out from the left edge of the window,
  // we just need to reserve all pos to the left of that img or img pos - 0,
  // e.g., img a at pos 1 we reserve 1 - 0 = 1 pos, if img a is at pos 2, then
  // we reserve 2 spots, 1, 0, or 2 - 0
  // it's the min of pos - 0 or the current overlap number

  const overlap = imgSize - Math.floor(maxNumPosWOOverlap / numOfMes);

  return overlap;
};

const getLeftImgBufferEdge = (rndPos, imgSize, overlap) => {
  return Math.max(rndPos - imgSize - (imgSize - 1) + overlap + 1, imgSize / -4);
};

const getRightImgBufferEdge = (rndPos, imgSize, overlap) => {
  return Math.min(rndPos + (imgSize - 1) + overlap - 1, 99 + imgSize / 2);
};

const addPosToHelperObjs = (pos, helperObjs) => {
  // add pos to list of claimed pos
  helperObjs.claimedPosSet.add(pos);
  // mark index which is equal to the pos in the visualization array
  helperObjs.claimedPosVizArr[pos] = 1;
  // add pos to claimed positions array
  helperObjs.claimedPosArr.push(pos);

  return helperObjs;
};

const claimPosAndNearby = (
  currPos,
  imgSize,
  overlap,
  numPosAvail,
  unclaimedPosSet,
) => {
  const leftEdgeImgBufferWOverlap = getLeftImgBufferEdge(
    currPos,
    imgSize,
    overlap,
  );
  const rightEdgeImgBufferWOverlap = getRightImgBufferEdge(
    currPos,
    imgSize,
    overlap,
  );
  for (
    let i = leftEdgeImgBufferWOverlap;
    i <= rightEdgeImgBufferWOverlap;
    i++
  ) {
    numPosAvail = unclaimedPosSet.size;
    if (unclaimedPosSet && numPosAvail > 0) {
      unclaimedPosSet.delete(i);
    }
  }
  return numPosAvail;
};

const fillPosWithOverlap = (
  imgSize,
  claimedPosSet,
  claimedPosVizArr,
  claimedPosArr,
  maxNumPosWOOverlap,
  posOverlapping,
  overlap,
  numOfMes,
) => {
  let numClaimedPos = 0;
  const maxNumPosAvail = 100 - numClaimedPos - imgSize + 1;

  // if we started at pos >= imgSize we'd be leaving enough room for another
  // img to fit in before it
  const maxPosForFirstImg = Math.floor((imgSize * 3) / 4) - overlap;
  const firstPos = floorRND(maxPosForFirstImg) - floorRND(imgSize) / 4;
  ({ claimedPosSet, claimedPosVizArr, claimedPosArr } = addPosToHelperObjs(
    firstPos,
    {
      claimedPosSet,
      claimedPosVizArr,
      claimedPosArr,
    },
  ));

  let prevPos = firstPos;
  numClaimedPos++;

  // TODO: figure how much we can space out if we're below the next overlap number
  let rndMaxSpacingAddition =
    Math.floor(numOfMes / maxNumPosWOOverlap) + (maxNumPosAvail % numOfMes);
  const minSpacing = imgSize - overlap - 1;
  let rnd = 0;
  while (numClaimedPos < numOfMes) {
    // if we've got greater than 1 extra space left to work with,
    // divide it by 2 so we don't use all the extra space up in the first couple
    // of positions
    if (rndMaxSpacingAddition > 0) {
      const rndNumForChance = floorRND(101);
      const rndChance = rndNumForChance % 2;
      const rndChanceOfAddingXtraSpacing = rndChance === 0;
      if (rndChanceOfAddingXtraSpacing && rndMaxSpacingAddition > 1) {
        const halfMaxAmtExtraSpacing = Math.floor(rndMaxSpacingAddition / 2);
        rnd = floorRND(halfMaxAmtExtraSpacing) + 1;
      } else {
        rnd = floorRND(rndMaxSpacingAddition + 1);
      }
    } else {
      rnd = 0;
    }
    // calc the pos
    const currPos = prevPos + minSpacing + 1 + rnd;
    rndMaxSpacingAddition -= rnd;

    ({ claimedPosSet, claimedPosVizArr, claimedPosArr } = addPosToHelperObjs(
      currPos,
      {
        claimedPosSet,
        claimedPosVizArr,
        claimedPosArr,
      },
    ));

    posOverlapping.withoutOverlap = posOverlapping.withoutOverlap + 1;

    numClaimedPos++;
    prevPos = currPos;
  }

  return {
    claimedPosSet,
    claimedPosVizArr,
    claimedPosArr,
    posOverlapping,
  };
};

/**
 * Generates random position and adds to and returns an array
 * @returns An array of random positions without overlap
 */
const fillPosWOOverlap = (
  claimedPosSet,
  claimedPosVizArr,
  claimedPosArr,
  unclaimedPosSet,
  imgSize,
  noLuck,
  numOfMes,
  totNumPosAvail,
) => {
  const overlap = 0;
  const numOfPosTakenImg = imgSize - 1;
  const numOfPosNeededForAllImgs = numOfPosTakenImg * numOfMes;
  let xtraSpacing = totNumPosAvail - numOfPosNeededForAllImgs;
  let rnd = xtraSpacing;
  let currPos = floorRND(imgSize + xtraSpacing);
  let prevPos = 0;
  let numPosAvail = unclaimedPosSet.size;

  // Remove first pos and imgSize - 1 positions after it to avoid overlap
  for (let i = 0; i < currPos + imgSize - 1; i++) {
    unclaimedPosSet.delete(i);
  }

  while (claimedPosArr.length < numOfMes) {
    prevPos = currPos;
    xtraSpacing -= rnd;
    ({ claimedPosSet, claimedPosVizArr, claimedPosArr } = addPosToHelperObjs(
      currPos,
      {
        claimedPosSet,
        claimedPosVizArr,
        claimedPosArr,
      },
    ));

    // should only hit this first conditional block if numOfMes <
    // maxNumPosWOOverlapping
    if (numPosAvail > 0) {
      // get a rnd num to add to prev pos
      rnd = floorRND(xtraSpacing + 1);
      currPos = prevPos + imgSize + rnd;

      // walk positions from leftmost position that would be overlapping too much
      // to the rightmost position that would be overlapping too much
      numPosAvail = claimPosAndNearby(
        currPos,
        imgSize,
        overlap,
        numPosAvail,
        unclaimedPosSet,
      );
    }
  }

  return {
    claimedPosSet,
    claimedPosVizArr,
    claimedPosArr,
    unclaimedPosSet,
    noLuck,
  };
};

/**
 * The `createColPosArrays` function calculates position arrays for images to
 * avoid overlapping based on the number of images and image size.
 * @param numOfMes - The number of images (images of 'me' in kaptcha-*me*)
 * parameter in the `createColPosArrays` function represents the number of
 * images or images that need to be positioned without overlapping on a grid.
 * This parameter is used to calculate the positions for the images based on the
 * `imgSize` provided.
 * @param imgSize - The `imgSize` parameter in the `createColPosArrays` function
 * represents the size of the image for which you are trying to allocate
 * positions. It is used to calculate the number of position slots available
 * based on the size of the image.
 * @returns The `createColPosArrays` function returns an object with the
 * positions array and some other metadata
 */
const createColPosArrays = (numOfMes, imgSize) => {
  /**
   *
   * the latter cases are what this fn is attempting to deal with
   *
   * Case #1
   *
   * if imgSize were 1, we'd have 100 position slots from 0 - 99
   *
   * in this case, the number of position slots is the same as the number of
   * images that could be generated without any overlapping
   *
   *
   * Case #2
   *
   * if imgSize were 5, we'd have 96 positions to work with 0 - 95
   *
   * in this case, the number of position slots is NOT the same as the number of
   * images that could be generated without any overlapping
   **/

  const finalPosToStayOnScreen = 99 - (imgSize / 4) * 3;
  // + 1 to account for 0 position
  const totNumPosAvail = finalPosToStayOnScreen + 1;
  // maximum number of position slots to avoid any images overlapping
  // uses floor() to be on the safe side and round to whole number
  const maxPosSlotsNoOverlap = Math.floor(totNumPosAvail / imgSize);
  const overlappingDataTracker = {
    withoutOverlap: 0,
    withPartialOverlap: 0,
    withOverlap: 0,
    withRandom: 0,
  };
  // since this relies on RNG, may not be able to find a position with the right
  // parameters, so to avoid an infinite loop, it gives up after a certain limit
  // is reached. The 'noLuck' variable is the number of times this happens.
  let noLuck = 0;
  let claimedPosSet = new Set();
  // This array is to visualize the spread of images. The indices of the array
  // correspond to the positions rendered. A value of 0 indicates no image is in
  // the position corresponding to that value's index value. A value of 1
  // indicates an image.
  let claimedPosVizArr = new Array(100).fill(0);
  let claimedPosArr = [];
  let unclaimedPosSet = new Set();

  for (let i = 0; i <= 100 - imgSize; i++) {
    unclaimedPosSet.add(i);
  }

  if (numOfMes > maxPosSlotsNoOverlap) {
    // with overlap
    const overlap = getMinOverlapNeeded(imgSize, totNumPosAvail, numOfMes);

    ({} = fillPosWithOverlap(
      imgSize,
      claimedPosSet,
      claimedPosVizArr,
      claimedPosArr,
      maxPosSlotsNoOverlap,
      overlappingDataTracker,
      overlap,
      numOfMes,
    ));
  } else {
    // without overlap
    ({
      claimedPosSet,
      claimedPosVizArr,
      claimedPosArr,
      unclaimedPosSet,
      noLuck,
    } = fillPosWOOverlap(
      claimedPosSet,
      claimedPosVizArr,
      claimedPosArr,
      unclaimedPosSet,
      imgSize,
      noLuck,
      numOfMes,
      totNumPosAvail,
    ));
  }

  return {
    claimedPosVizArr,
    claimedPosArr,
    noLuck,
    posOverlapping: overlappingDataTracker,
    maxNumPosWOOverlap: maxPosSlotsNoOverlap,
  };
};

/**
 * It generates a random string of characters that can be used as a code
 * @param numOfCodes - The number of codes you want to generate.
 * @returns An array of codes.
 */
const generateCodes = (numOfCodes) => {
  const codes: Array<String> = [];
  for (let i = 0; i < numOfCodes; i++) {
    const code = crypto.randomBytes(64).toString("base64url");
    codes.push(code);
  }

  return codes;
};

const getImgToUseAtPos = (
  chanceForOh,
  ohs,
  ones,
  twos,
  image,
  position,
  initPos,
  rnd,
  immediateRight,
  immediateLeft,
) => {
  if (
    chanceForOh > 0 &&
    position !== immediateRight &&
    position !== immediateLeft &&
    floorRND(chanceForOh) === 0
  ) {
    const rndOhIndex = floorRND(ohs.length);
    image = ohs[rndOhIndex];
  } else if (position < initPos) {
    // rnd will be < 0 if ones and twos arrays are of different lengths
    if (rnd < 0) {
      rnd = floorRND(ones.length);
    }
    image = ones[rnd];
  } else {
    // rnd will be < 0 if ones and twos arrays are of different lengths
    if (rnd < 0) {
      rnd = floorRND(twos.length);
    }
    image = twos[rnd];
  }

  return image;
};

const getImgToUseAtPosHorizontal = (
  chanceForOh,
  ohs,
  ohhs,
  ones,
  oness,
  twos,
  twoss,
  image,
  image2,
  position,
  initPos,
  rnd,
  immediateRight,
  immediateLeft,
) => {
  if (
    chanceForOh > 0 &&
    position !== immediateRight &&
    position !== immediateLeft &&
    floorRND(chanceForOh) === 0
  ) {
    const rndOhIndex = floorRND(ohs.length);
    image = ohs[rndOhIndex];
    image2 = ohhs[rndOhIndex];
  } else if (position < initPos) {
    // rnd will be < 0 if ones and twos arrays are of different lengths
    if (rnd < 0) {
      rnd = floorRND(ones.length);
    }
    image = ones[rnd];
    image2 = oness[rnd];
  } else {
    // rnd will be < 0 if ones and twos arrays are of different lengths
    if (rnd < 0) {
      rnd = floorRND(twos.length);
    }
    image = twos[rnd];
    image2 = twoss[rnd];
  }

  return { image, image2 };
};

const fillRenderings = (
  numOfMes,
  initRND,
  chanceForOh,
  ohs,
  ones,
  twos,
  codes,
  claimedPosArr,
  claimedPosVizArr,
  initPos,
  renderings,
) => {
  let rnd = -1;
  let code = 0;
  let position = 0;
  let image = "";
  let immediateRight = initPos + 1;
  let immediateLeft = initPos - 1;

  for (let i = initPos + 1; i < claimedPosVizArr.length; i++) {
    if (claimedPosVizArr[i]) {
      immediateRight = i;
      break;
    }
  }

  for (let i = initPos - 1; i >= 0; i--) {
    if (claimedPosVizArr[i]) {
      immediateLeft = i;
      break;
    }
  }

  for (let i = 0; i < numOfMes; i++) {
    // skip the "chosen one" index (the one we used for initializing renderings)
    if (i === initRND) {
      continue;
    }

    if (ones.length === twos.length) {
      rnd = floorRND(ones.length);
    }

    code = codes[i];
    position = claimedPosArr[i];

    image = getImgToUseAtPos(
      chanceForOh,
      ohs,
      ones,
      twos,
      image,
      position,
      initPos,
      rnd,
      immediateRight,
      immediateLeft,
    );

    renderings[i] = { value: code, pos: position, img: image };
  }

  return renderings;
};

const fillRenderings2D = (
  numOfMes,
  initRND,
  chanceForOh,
  ohs,
  ohhs,
  ones,
  oness,
  twos,
  twoss,
  codes,
  claimedPosArr,
  claimedPosVizArr,
  initPos,
  renderings,
) => {
  let rnd = -1;
  let code = 0;
  let position = 0;
  let image = "";
  let image2 = "";
  let immediateRight = initPos + 1;
  let immediateLeft = initPos - 1;

  for (let i = initPos + 1; i < claimedPosVizArr.length; i++) {
    if (claimedPosVizArr[i]) {
      immediateRight = i;
      break;
    }
  }

  for (let i = initPos - 1; i >= 0; i--) {
    if (claimedPosVizArr[i]) {
      immediateLeft = i;
      break;
    }
  }

  for (let i = 0; i < numOfMes; i++) {
    // skip the "chosen one" index (the one we used for initializing renderings)
    if (i === initRND) {
      continue;
    }

    if (ones.length === twos.length) {
      rnd = floorRND(ones.length);
    }

    code = codes[i];
    position = claimedPosArr[i];

    ({ image, image2 } = getImgToUseAtPosHorizontal(
      chanceForOh,
      ohs,
      ohhs,
      ones,
      oness,
      twos,
      twoss,
      image,
      image2,
      position,
      initPos,
      rnd,
      immediateRight,
      immediateLeft,
    ));

    renderings[i] = { value: code, pos: position, img: image };
  }

  return renderings;
};

const characterSets = {
  seeingDouble,
  ahhhhhh,
  anthroid,
  // The Bitwarden asset suffixes describe which side of the target they belong
  // on, rather than the direction their arrows point.
  bitwarden: {
    me: bitwarden.pointBW,
    a: bitwarden.pointBW_L,
    b: bitwarden.pointBW_R,
  },
};

const getImgOptions = (theme: GameTheme) => {
  if (theme === "racing") {
    return {
      ohs: shuffleArray([...racing.meee]),
      ohhs: shuffleArray([...racing.meeee]),
      ones: shuffleArray([...racing.pointF]),
      oness: shuffleArray([...racing.pointFF]),
      twos: shuffleArray([...racing.pointG]),
      twoss: shuffleArray([...racing.pointGG]),
    };
  }

  const { me, a, b } = characterSets[theme];
  return {
    ohs: shuffleArray([...me]),
    ones: shuffleArray([...a]),
    twos: shuffleArray([...b]),
  };
};

const combineCodesAndPosArrayAndImgs = (
  numOfMes,
  codes,
  claimedPosArr,
  claimedPosVizArr,
  theme,
) => {
  // init
  let renderings: Renderings = {};
  const initRND = floorRND(numOfMes);
  const initCode = codes[initRND];
  const initPos = claimedPosArr[initRND];

  const isEasy = numOfMes <= 3;
  const chanceForOh = isEasy ? 10 : 0;

  // img options
  const imgOptions = getImgOptions(theme);

  if (Object.values(imgOptions).length > 3) {
    const { ohs, ohhs, ones, oness, twos, twoss } = imgOptions;

    const rndOh = floorRND(ohs.length);
    const initImage = ohs[rndOh];
    const initImage2 = ohhs[rndOh];

    // initial rendering
    renderings[initRND] = {
      value: initCode,
      pos: initPos,
      img: initImage,
    };

    renderings = fillRenderings2D(
      numOfMes,
      initRND,
      chanceForOh,
      ohs,
      ohhs,
      ones,
      oness,
      twos,
      twoss,
      codes,
      claimedPosArr,
      claimedPosVizArr,
      initPos,
      renderings,
    );
  } else {
    const { ohs, ones, twos } = imgOptions;

    const rndOh = floorRND(ohs.length);
    const initImage = ohs[rndOh];

    // initial rendering
    renderings[initRND] = { value: initCode, pos: initPos, img: initImage };

    renderings = fillRenderings(
      numOfMes,
      initRND,
      chanceForOh,
      ohs,
      ones,
      twos,
      codes,
      claimedPosArr,
      claimedPosVizArr,
      initPos,
      renderings,
    );
  }

  if (!isEasy) {
    const { ohs } = imgOptions;
    const answerImage = renderings[initRND].img;
    const alternatives = [...new Set(ohs)].filter((img) => img !== answerImage);
    const decoys = Object.values(renderings).filter(
      ({ value }) => value !== initCode,
    );
    const before = Math.max(
      -1,
      ...decoys.filter(({ pos }) => pos < initPos).map(({ pos }) => pos),
    );
    const after = Math.min(
      100,
      ...decoys.filter(({ pos }) => pos > initPos).map(({ pos }) => pos),
    );
    // Keep the directional hints nearest the answer whenever space permits.
    const candidates = [
      ...shuffleArray(decoys.filter(({ pos }) => pos < before || pos > after)),
      ...shuffleArray(
        decoys.filter(({ pos }) => pos >= before && pos <= after),
      ),
    ];
    const minExtras = numOfMes >= 20 ? 2 : 1;
    const maxExtras = Math.min(alternatives.length, candidates.length - 2);
    const extraCount = minExtras + floorRND(maxExtras - minExtras + 1);
    alternatives.slice(0, extraCount).forEach((img, index) => {
      candidates[index].img = img;
    });
  }

  return { code: initCode, renderings: renderings };
};

export type GenerateChallengesRequestParams = {
  numOptions: number;
  imgSize: number;
  imgSizeRacing: number;
  theme: GameTheme;
};

export const createChallenges = async (
  params: GenerateChallengesRequestParams,
): Promise<Challenges> => {
  const difficulty = params.numOptions;
  const imgSize = params.imgSize;
  const imgSizeRacing = params.imgSizeRacing;
  const theme = params.theme;
  const bgImgSrc = gameThemes[theme].bg;
  let size;
  if (theme === "racing") {
    size = imgSizeRacing;
  } else {
    size = imgSize;
  }
  let {
    claimedPosVizArr,
    claimedPosArr,
    noLuck,
    posOverlapping,
    maxNumPosWOOverlap,
  } = createColPosArrays(difficulty, size);

  const codes = generateCodes(difficulty);

  const { code, renderings } = combineCodesAndPosArrayAndImgs(
    difficulty,
    codes,
    claimedPosArr,
    claimedPosVizArr,
    theme,
  );
  const numDirectOverlaps =
    claimedPosArr.length - claimedPosVizArr.filter((pos) => pos).length;

  const positionsSorted = claimedPosArr.sort((a, b) => {
    if (a < b) {
      return -1;
    } else if (a > b) {
      return 1;
    } else {
      return 0;
    }
  });

  const output: Challenges = {
    themeSrc: bgImgSrc,
    code: code,
    renderings: renderings,
    posArray: claimedPosVizArr,
    positions: claimedPosArr,
    positionsSorted: positionsSorted,
    posArrayLength: claimedPosArr.length,
    noLuck: noLuck,
    posOverlapping: posOverlapping,
    maxNumPosWOOverlap: maxNumPosWOOverlap,
    numDirectOverlaps: numDirectOverlaps,
  };

  return output;
};

export default createChallenges;
